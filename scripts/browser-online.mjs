import assert from "node:assert/strict";

import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { PeerServer } from "peer";
import { createServer } from "vite";

// Exercise the real signalling protocol and WebRTC transport on loopback.
// Neither signaller IDs nor the game are sent to an external service.
const count = process.env.ONLINE_PLAYERS === "4" ? 4 : 2;
const dir = "output/online" + count;
await mkdir(dir, { recursive: true });
const httpServer = await new Promise((resolve) =>
  PeerServer({ host: "127.0.0.1", port: 0, path: "/" }, resolve),
);
const signalling = "http://127.0.0.1:" + httpServer.address().port + "/";
const vite = await createServer({
  configFile: false,
  define: {
    "import.meta.env.VITE_PEER_SERVER": JSON.stringify(signalling),
    "import.meta.env.VITE_PEER_ICE_SERVERS": JSON.stringify("[]"),
  },
  server: {
    watch: null,
    hmr: false,
    host: "127.0.0.1",
    port: 5389,
    strictPort: false,
  },
});
await vite.listen();
const url = vite.resolvedUrls.local[0];
const browser = await chromium.launch({ headless: true });
const errors = [];
const pages = [];
const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()));
const key = "there-and-back-again.save.v1";
const saved = (p) => p.evaluate((k) => localStorage.getItem(k), key);
async function open(href, width = 1440) {
  const p = await browser.newPage({
    viewport: { width, height: 960 },
    reducedMotion: "reduce",
  });
  pages.push(p);
  p.setDefaultTimeout(35000);
  p.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  p.on("console", (e) => {
    if (e.type() === "error") console.error(e.text());
  });
  await p.addInitScript(() => {
    if (!location.protocol.startsWith("http")) return;
    // Interrupt the actual guest data channel, without any hooks in the app.
    const create = RTCPeerConnection.prototype.createDataChannel;
    RTCPeerConnection.prototype.createDataChannel = function (...args) {
      const channel = create.apply(this, args);
      window.cutChannel = () => channel.close();
      window.loseReply = () =>
        channel.addEventListener(
          "message",
          (event) => {
            event.stopImmediatePropagation();
            channel.close();
          },
          { capture: true, once: true },
        );
      return channel;
    };
    localStorage.setItem("there-and-back-again.tutorial", "seen");
    localStorage.setItem("there-and-back-again.review-mode", "decisions");
  });
  await p.goto(href, { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.locator("#start-btn").waitFor({ state: "attached", timeout: 90000 });
  return p;
}
const tap = (p, name) => p.getByRole("button", { name, exact: true }).click();
const shot = async (p, name) => {
  await p.screenshot({ path: dir + "/" + name + ".png" });
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    name + " overflow",
  );
};
const turn = (p) =>
  p
    .locator(
      ".turn-panel .turn-actions .primary:visible, .mobile-action-bar .turn-actions .primary:visible",
    )
    .first()
    .click();
const active = (p, i) =>
  p.waitForFunction(
    (i) => JSON.parse(window.render_game_to_text()).table?.active === i,
    i,
  );
try {
  const host = await open(url);
  await tap(host, "Online multiplayer");
  await tap(host, "Set up multiplayer");
  assert.equal(await host.locator(".setup-seats > button").count(), 2);
  if (count === 4) await tap(host, "4 players");
  await host.locator("#start-btn").click();
  await tap(host, "Online table");
  await tap(host, "Open table");
  const playerLink = host.getByLabel("Player 2 invitation");
  const expired = await playerLink.inputValue();
  await tap(host, "Replace link for Player 2");
  await tap(host, "Keep link");
  assert.equal(await playerLink.inputValue(), expired);
  await tap(host, "Replace link for Player 2");
  await tap(host, "Create new link");
  const invite = await playerLink.inputValue();
  assert.notEqual(expired, invite);
  assert(invite.startsWith(url + "#table="));
  const extraLinks = [];
  for (let i = 3; i <= count; i++)
    extraLinks.push(
      await host.getByLabel("Player " + i + " invitation").inputValue(),
    );
  await shot(host, "invite");
  await tap(host, "Back to game");
  const guest = await open(expired, 390);
  await tap(guest, "Join table");
  await guest.getByText(/invitation has expired/i).waitFor();
  await guest.locator("#invitation").fill(invite);
  await shot(guest, "join");
  await tap(guest, "Join table");
  await guest.locator(".online-table-button").waitFor();
  await active(guest, 0);
  assert.equal((await state(guest)).online.seat, 1);
  assert.deepEqual((await state(host)).online.joined, [1]);
  assert.equal(await saved(guest), null);
  assert(await guest.locator(".seat-tab").first().isDisabled());
  assert.match(
    await guest.locator(".online-wait").first().innerText(),
    /Waiting for Player 1/i,
  );
  const readHand = async (p, seat) => {
    const tray = p.locator('#your-hand[data-readonly="true"]');
    await tray.waitFor();
    const own = (await state(p)).table.seats[seat];
    assert(
      (await tray.locator(".zone-label").innerText())
        .toLowerCase()
        .includes(own.name.toLowerCase()),
    );
    assert.equal(await tray.locator(".hand-art").count(), own.hand.length);
    assert.equal(
      await p
        .locator(".player-decks .physical-deck")
        .getAttribute("aria-label"),
      own.deckCount + " cards in player deck",
    );
    assert.equal(
      await p
        .locator(".mobile-action-bar small > span[aria-label]")
        .getAttribute("aria-label"),
      own.threat + " threat",
    );
    assert.equal(await tray.locator(".hand-play, [data-can-lift]").count(), 0);
  };
  await readHand(guest, 1);
  assert.match(await guest.title(), /^Player 1 to play/);
  assert.match(await host.title(), /^Your move/);
  await guest.locator("#your-hand").scrollIntoViewIfNeeded();
  await shot(guest, "waiting");
  await guest.locator("#your-hand .hand-art").first().click();
  await guest.locator(".card-detail").waitFor();
  assert.equal(await guest.locator(".card-detail .primary").count(), 0);
  await guest.keyboard.press("Escape");
  await guest.locator(".card-detail").waitFor({ state: "detached" });
  assert.equal((await state(host)).table.active, 0);
  const extras = [];
  for (const link of extraLinks) {
    const p = await open(
      extras.length ? link : invite,
      extras.length ? 320 : 1024,
    );
    if (!extras.length) {
      // A second browser with the same URL cannot evict the current guest.
      await tap(p, "Join table");
      await p.getByText(/seat is taken/i).waitFor();
      assert.deepEqual((await state(host)).online.joined, [1]);
      assert.equal((await state(guest)).online.reconnecting, false);
      await p.locator("#invitation").fill(link);
    }
    await tap(p, "Join table");
    await p.locator(".online-table-button").waitFor();
    extras.push(p);
    assert.equal((await state(p)).online.seat, extras.length + 1);
  }
  await guest.waitForFunction(
    (n) => JSON.parse(window.render_game_to_text()).online.joined.length === n,
    count - 1,
  );
  await tap(guest, "Online table");
  assert.equal(await guest.locator(".online-seat").count(), count);
  await shot(guest, "roster");
  await tap(guest, "Back to game");
  // Advance on the host while the guest has no channel.
  await guest.evaluate(() => window.cutChannel());
  await guest.waitForFunction(
    () => JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  await turn(host);
  await active(guest, 1);
  await guest.waitForFunction(
    () => !JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  await readHand(host, 0);
  assert.match(await guest.title(), /^Your move/);
  assert.match(await host.title(), /^Player 2 to play/);
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  assert.equal(await guest.locator("#your-hand[data-readonly]").count(), 0);
  await shot(guest, "turn");
  // Drop the response to an accepted move. The host must not see a replay.
  await guest.evaluate(() => window.loseReply());
  await turn(guest);
  await guest.waitForFunction(
    () => JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  await guest.waitForFunction(
    () => !JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  assert.equal((await state(guest)).online.waiting, false);
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  for (const [i, p] of extras.entries()) {
    await active(p, i + 2);
    await shot(p, "turn-" + (i + 3));
    await turn(p);
  }
  await host.waitForFunction(
    () => JSON.parse(window.render_game_to_text()).phase === "resource",
  );
  await guest.waitForFunction(
    () => JSON.parse(window.render_game_to_text()).phase === "resource",
  );
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  assert.equal(JSON.parse(await saved(host)).phase, "resource");
  assert.equal(await saved(guest), null);
  await shot(host, "after");
  // A longer offline interval keeps the hand readable. Retry immediately
  // upon network restoration and ensure no invitation reaches storage.
  await guest.evaluate(() => {
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    window.dispatchEvent(new Event("offline"));
  });
  await guest.waitForFunction(
    () => JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  await readHand(guest, 1);
  await tap(guest, "Online players and connection");
  await guest.getByText("Restoring your connection…").waitFor();
  await shot(guest, "reconnecting");
  await guest.evaluate((auto) => {
    delete navigator.onLine;
    if (auto) window.dispatchEvent(new Event("online"));
  }, count === 2);
  if (count === 4) await tap(guest, "Retry now");
  await guest.waitForFunction(
    () => !JSON.parse(window.render_game_to_text()).online.reconnecting,
  );
  await tap(guest, "Back to game");
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  assert.equal(await guest.evaluate(() => location.hash), "");
  for (const p of [host, guest]) {
    assert.equal(
      await p.evaluate(
        (k) =>
          JSON.stringify(localStorage).includes(k) ||
          window.render_game_to_text().includes(k),
        invite.split(".").at(-1),
      ),
      false,
    );
  }
  await tap(guest, "Online table");
  await tap(guest, "Leave table");
  await guest.locator("#start-btn").waitFor();
  await host.waitForFunction(
    () =>
      JSON.parse(window.render_game_to_text()).online.joined.includes(1) ===
      false,
  );
  assert.equal(await saved(guest), null);
  // A pre-existing solo game must survive joining and disconnecting.
  await guest.locator("#start-btn").click();
  await guest.locator(".card-table").waitFor();
  const prior = await saved(guest);
  assert(prior);
  await guest
    .getByRole("button", { name: "Adventures", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await tap(guest, "Online multiplayer");
  await guest.locator("#invitation").fill(invite);
  await tap(guest, "Join table");
  await guest.locator(".online-table-button").waitFor();
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  await tap(host, "Online table");
  await tap(host, "Replace link for Player 2");
  await tap(host, "Disconnect & replace");
  const next = await playerLink.inputValue();
  assert.notEqual(invite, next);
  await guest.getByText(/invitation has expired/i).waitFor();
  assert.equal(await saved(guest), prior);
  assert.equal((await state(host)).online.joined.length, count - 2);
  await guest.locator("#invitation").fill(next);
  await tap(guest, "Join table");
  await guest.locator(".online-table-button").waitFor();
  assert.deepEqual((await state(guest)).table, (await state(host)).table);
  await tap(host, "Close table");
  await guest.getByText(/host disconnected|connection lost/i).waitFor();
  assert.equal(await saved(guest), prior);
  assert.deepEqual(errors, []);
  console.log(
    "Online table passed: invitation, " +
      count +
      " browsers, invitation replacement, own hand, roster, dropped channel and acknowledgement, handoffs, matching state, local save isolation, leave, rejoin and host disconnect.",
  );
} catch (e) {
  for (const [i, p] of pages.entries()) {
    console.error(await p.locator("dialog[open]").allTextContents());
    await p.screenshot({ path: dir + "/error-" + i + ".png" }).catch(() => {});
  }
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  await vite.close();
  httpServer.close();
  // PeerServer maintains an internal timer after its HTTP listener closes.
  process.exit(process.exitCode ?? 0);
}
