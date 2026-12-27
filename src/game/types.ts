export type Sphere =
  "leadership" | "spirit" | "tactics" | "lore" | "neutral" | "encounter";
export interface Card {
  /** A Saga treasure: played as an attachment, added only when discovered. */
  treasure?: boolean;
  /** Cost context for plays from another zone; never changes the printed definition. */
  playOrigin?: "hand" | "deck" | "discard";
  /** Physical owner for costs that inspect an owner’s private zones. */
  playOwner?: number;
  /**
   * Played from the top of the deck with Gandalf (The Road Darkens), who then
   * has the printed leadership, lore, tactics and spirit icons.
   */
  gandalfDeckPlay?: boolean;
  code: string;
  name: string;
  type_code: string;
  /** Objective-locations follow every location rule and retain their printed card kind. */
  objectiveLocation?: boolean;
  sphere_code: string;
  cost?: number | string;
  threat?: number;
  willpower?: number;
  attack?: number;
  defense?: number;
  health?: number;
  traits?: string;
  text?: string;
  shadow?: string;
  is_unique?: boolean;
  pack_name?: string;
  pack_code?: string;
  imagesrc?: string;
  illustrator?: string;
  quantity?: number;
  /** Printed maximum copies per player's deck, when stricter than the default three. */
  deck_limit?: number;
  /** Copies in the official easy-mode encounter deck when fewer than `quantity`. */
  easy_quantity?: number;
  /** Printed wheel symbols used only when looking at cards during Sailing tests. */
  sailing?: number;
  /** Printed Sauron's Eye icons counted in Fortitude tests (The Mountain of Fire). */
  sauron_eyes?: number;
  /** The Dream-chaser campaign: the XP cost printed on an upgradable card's face. */
  upgrade_xp?: number;
  /**
   * The Dream-chaser campaign: the sphere icon printed on a boon (Galdor's
   * Counsel, Command, …); its cost is paid with that sphere's resources.
   */
  boon_sphere?: Sphere;
  /** Printed mark in the lower right corner of Beneath the Sands encounter cards. */
  on_track?: boolean;
  /** Printed Track keyword value used after travel while Search is Off Track. */
  track?: number;
  engagement?: number;
  quest?: number;
  victory?: number;
  encounter_set?: string;
  url?: string;
  /** Reference-catalog provenance does not confer automated gameplay support. */
  source_url?: string;
  source?: "ringsdb" | "octgn" | "ffg" | "dragncards";
  octgnid?: string;
  official?: boolean;
  nightmare?: boolean;
  back_text?: string;
  back_shadow?: string;
  back_type_code?: string;
  back_sphere_code?: string;
  back_engagement?: number;
  back_threat?: number;
  back_willpower?: number;
  back_attack?: number;
  back_defense?: number;
  back_health?: number;
  back_quest?: number;
  back_name?: string;
  back_traits?: string;
  back_imagesrc?: string;
  /** Printed X, dash or variable values retained alongside numeric game fields. */
  printed_stats?: Partial<
    Record<
      | "cost"
      | "threat"
      | "willpower"
      | "attack"
      | "defense"
      | "health"
      | "quest"
      | "engagement"
      | "victory",
      string
    >
  >;
  side?: "A" | "B";
  packs?: (string | { pack_code: string; pack_name?: string })[];
  /** Exact alias of an existing scripted definition, when identifiers differ by source. */
  engine_code?: string;
}
export interface Attachment {
  /** Borrowed attachments on encounter cards retain the player who played them. */
  controller?: number;
  /** Cards attached by Nameless enemies retain only their printed cost. */
  namelessCard?: boolean;
  dynamicTraits?: string[];
  resourceTokens?: number;
  /** Face-down Eagle cards retain physical ownership but no printed abilities. */
  facedown?: boolean;
  /** Flies and Spiders: a facedown player card attached as poison. */
  poison?: boolean;
  /**
   * Thorongil: the hero card attached to it (another version of its host),
   * whose game text and resource icon the host gains (src/game/text-alias.ts).
   */
  heroCard?: string;
  owner?: number;
  id: string;
  code: string;
  exhausted: boolean;
  /** Derived from active effects; restoration recalculates this value. */
  blanked?: boolean;
}
export interface Unit {
  /** Thalion becomes a hero while three side quests are in the victory display. */
  eredThalionHero?: boolean;
  /** Prince Imrahil is a hero while a hero card is in his owner's discard pile. */
  fwpImrahilHero?: boolean;
  /** Captured Corsair Skirmishers retain their physical card as Ship objectives. */
  cobasShipObjective?: boolean;
  cobasGuarding?: string[];
  /** Physical encounter card belonging to the Stormcaller's separate area. */
  stormcallerArea?: boolean;
  /** Physical encounter card belonging to the Orc staging area. */
  raceHaradArea?: boolean;
  /** Na'asiyah's resource bonus is fixed when this attack begins. */
  raidCombatResourceBonus?: number;
  /** The Mission objective retains its physical identity when turned over. */
  flipped?: boolean;
  /** Cold from Angmar preserves printed keywords and traits while blanking abilities. */
  printedKeywordsPreserved?: boolean;
  /** Revealed in Wrath preserves printed traits while blanking printed keywords. */
  printedTraitsPreserved?: boolean;
  /** Actual resource spending, independent of transfers and forced losses. */
  resourcesSpentRound?: number;
  ignoreThreatRound?: number;
  roundDefense?: number;
  /** Controller of a borrowed player attachment waiting in staging. */
  controller?: number;
  /** Noiseless Movement's lasting restriction; optional engagement stays legal. */
  noEngagementRound?: number;
  /** Physical shadow visibility is independent of resolved shadow effects. */
  faceupShadows?: boolean[];
  morgulExtraAttacks?: number;
  /** Dunland Tribesman bonuses expire at round end. */
  roundThreat?: number;
  roundAttack?: number;
  /** Willpower modifiers that last until the end of the round. */
  roundWill?: number;
  /** Resolved shadow protections expire when the attached shadows are discarded. */
  shadowCancelsDamage?: boolean;
  /** Frenzied Attack lasts through refresh, until the round ends. */
  roundCannotTakeDamage?: boolean;
  /** Time tokens on revealed encounter cards, independent of resource pools. */
  timeCounters?: number;
  /** Derived immunity granted by an active scenario effect. */
  immuneToPlayerEffects?: boolean;
  /** Flies and Spiders: an unconscious character (rotated 180 degrees). */
  unconscious?: boolean;
  shadowCancelsCombatDamage?: boolean;
  /** Derived global continuous traits and keywords. */
  dynamicTraits?: string[];
  dynamicKeywords?: string[];
  /** Lasting keyword grants survive phase ends and end with the round. */
  roundKeywords?: string[];
  /** Derived printed-text blanking; lasting modifiers remain separate. */
  blanked?: boolean;
  /** Lasting grants remain until phase end even if their source leaves play. */
  phaseResourceIcons?: string[];
  /** Derived resource icons granted by current engagement conditions. */
  dynamicResourceIcons?: string[];
  /** Derived: the character has lost its sphere resource icons (Haunted Valley). */
  noResourceIcons?: boolean;
  owner?: number;
  consideredEnemyAttackedBy?: number[];
  attackedBy?: number[];
  id: string;
  code: string;
  exhausted: boolean;
  damage: number;
  progress: number;
  resources: number;
  committed: boolean;
  attachments: Attachment[];
  boost: number;
  attacked: boolean;
  temporary?: boolean;
  tempThreat?: number;
  tempEngagement?: number;
  tempWill?: number;
  tempAttack?: number;
  tempDefense?: number;
  suppressed?: boolean;
  feinted?: boolean;
  /** Players protected from this enemy's attacks for the current phase. */
  preventedAttacks?: number[];
  beornReturn?: boolean;
  shadows: string[];
  revealedShadowCount?: number;
  guarding?: string;
  facedownCard?: string;
  facedownCardId?: string;
}
export type ScenarioId =
  | "mirkwood"
  | "anduin"
  | "dol-guldur"
  | "hunt-for-gollum"
  | "conflict-at-the-carrock"
  | "hills-of-emyn-muil"
  | "journey-to-rhosgobel"
  | "dead-marshes"
  | "return-to-mirkwood"
  | "into-the-pit"
  | "the-seventh-level"
  | "flight-from-moria"
  | "redhorn-gate"
  | "road-to-rivendell"
  | "watcher-in-the-water"
  | "the-long-dark"
  | "foundations-of-stone"
  | "peril-in-pelargir"
  | "into-ithilien"
  | "siege-of-cair-andros"
  | "the-stewards-fear"
  | "the-druadan-forest"
  | "encounter-at-amon-din"
  | "assault-on-osgiliath"
  | "the-blood-of-gondor"
  | "the-morgul-vale"
  | "fords-of-isen"
  | "to-catch-an-orc"
  | "into-fangorn"
  | "the-dunland-trap"
  | "intruders-in-chetwood"
  | "the-weather-hills"
  | "deadmens-dike"
  | "wastes-of-eriador"
  | "escape-from-mount-gram"
  | "across-the-ettenmoors"
  | "the-treachery-of-rhudaur"
  | "the-battle-of-carn-dum"
  | "the-dread-realm"
  | "voyage-across-belegaer"
  | "the-fate-of-numenor"
  | "raid-on-the-grey-havens"
  | "flight-of-the-stormcaller"
  | "the-thing-in-the-depths"
  | "temple-of-the-deceived"
  | "the-drowned-ruins"
  | "a-storm-on-cobas-haven"
  | "the-city-of-corsairs"
  | "escape-from-umbar"
  | "desert-crossing"
  | "the-long-arm-of-mordor"
  | "the-mumakil"
  | "race-across-harad"
  | "beneath-the-sands"
  | "the-black-serpent"
  | "the-dungeons-of-cirith-gurat"
  | "the-crossings-of-poros"
  | "journey-up-the-anduin"
  | "lost-in-mirkwood"
  | "the-kings-quest"
  | "the-withered-heath"
  | "roam-across-rhovanion"
  | "fire-in-the-night"
  | "the-ghost-of-framsburg"
  | "mount-gundabad"
  | "the-fate-of-wilderland"
  | "the-river-running"
  | "danger-in-dorwinion"
  | "temple-of-doom"
  | "the-land-of-sorrow"
  | "the-fortress-of-nurn"
  | "the-massing-at-osgiliath"
  | "we-must-away-ere-break-of-day"
  | "over-the-misty-mountains-grim"
  | "dungeons-deep-and-caverns-dim"
  | "flies-and-spiders"
  | "the-lonely-mountain"
  | "the-battle-of-five-armies"
  | "the-battle-of-lake-town"
  | "a-shadow-of-the-past"
  | "a-knife-in-the-dark"
  | "flight-to-the-ford"
  | "the-stone-of-erech"
  | "the-old-forest"
  | "the-ring-goes-south"
  | "journey-in-the-dark"
  | "breaking-of-the-fellowship"
  | "fog-on-the-barrow-downs"
  | "the-uruk-hai"
  | "helms-deep"
  | "the-road-to-isengard"
  | "the-passage-of-the-marshes"
  | "journey-to-the-cross-roads"
  | "shelobs-lair"
  | "the-passing-of-the-grey-company"
  | "the-siege-of-gondor"
  | "the-battle-of-the-pelennor-fields"
  | "the-tower-of-cirith-ungol"
  | "the-black-gate-opens"
  | "mount-doom"
  | "the-oath-2018"
  | "the-oath"
  | "the-ruins-of-belegost"
  | "murder-at-the-prancing-pony"
  | "the-siege-of-annuminas"
  | "attack-on-dol-guldur"
  | "the-caves-of-nibin-dum-2018"
  | "the-caves-of-nibin-dum"
  | "the-wizards-quest"
  | "the-woodland-realm"
  | "the-mines-of-moria"
  | "escape-from-khazad-dum"
  | "the-hunt-for-the-dreadnaught"
  | "under-the-ash-mountains"
  | "challenge-of-the-wainriders"
  | "the-city-of-ulfast"
  | "wrath-and-ruin"
  | "the-antlered-crown"
  | "celebrimbors-secret"
  | "the-nin-in-eilph"
  | "trouble-in-tharbad"
  | "the-three-trials"
  | "shadow-and-flame";
export type PlayMode = "normal" | "campaign";
export interface CampaignState {
  /**
   * The Lord of the Rings saga campaign or the Angmar Awakened campaign;
   * absent for Mirkwood Paths.
   */
  kind?: "saga" | "angmar" | "dreamchaser" | "ered";
  /**
   * The Lord of the Rings campaign played with the Nightmare Decks: each
   * chapter with a supported Nightmare Deck is set up in Nightmare mode (its
   * campaign mode Nightmare recipe), the others as usual.
   */
  nightmare?: boolean;
  /** The Dream-chaser campaign: unspent XP. */
  xp?: number;
  /** The Dream-chaser campaign: the checkboxes marked next to each scalable or upgradable card's title. */
  marks?: Record<string, number>;
  /** The Dream-chaser campaign: the seat each Recurring Nightmare in the Campaign Pool is shuffled into (one per copy). */
  nightmares?: number[];
  /**
   * Mirkwood Paths: The Dark of Mirkwood's two-scenario mini campaign, begun
   * at The Oath with a blank Campaign Log (without the Core Set's three parts).
   */
  mini?: boolean;
  /**
   * Mirkwood Paths (The Oath): each Adaptation boon in the Campaign Pool and
   * the seat of the player who chose it; it attaches to one of that player's
   * heroes at each later setup.
   */
  adaptations?: Record<string, number>;
  /** Mirkwood Paths: the Adaptation boons whose once-per-campaign Action is recorded as used. */
  adaptationsUsed?: string[];
  /** Mirkwood Paths (The Caves of Nibin-Dûm): the seats whose copy of "No Time to Waste!" is in the Campaign Pool. */
  noTimeToWaste?: number[];
  /** The Caves of Nibin-Dûm's resolution: the final threat was under 40 and a retired Ranger was rescued. */
  rangerRescued?: boolean;
  /**
   * The seats whose copy of Ranger Sense is in the Campaign Pool: in a later
   * campaign it is shuffled into that player's deck at each setup.
   */
  rangerSense?: number[];
  /**
   * Ered Mithrin: the treasures recorded in the Campaign Log (discovered); a
   * player may add each to their deck before a game.
   */
  treasures?: string[];
  /**
   * Ered Mithrin: the notes marked in the Campaign Log ("turayn": Turayn has
   * taken an oath of vigilance; later "melanwar", "isolde", "beldis").
   */
  notes?: string[];
  /**
   * Ered Mithrin: the encounter cards in the Campaign Pool other than burdens,
   * with the number of copies written in the Campaign Log; they join each
   * encounter deck regardless of encounter set.
   */
  encounterPool?: Record<string, number>;
  /**
   * Ered Mithrin: the seats whose copy of Misplaced Trust is in the Campaign
   * Pool (Roam Across Rhovanion); it is shuffled into that player's deck
   * after the starting hand at each setup.
   */
  misplaced?: number[];
  /**
   * Ered Mithrin: the uses of Beldis marked in the Campaign Log, by seat
   * (each player has 4 for the campaign).
   */
  beldis?: number[];
  /** Angmar Awakened: the damage noted for Protect the Innocent (and later Arnor Ravaged). */
  innocent?: number;
  /** Angmar Awakened: Protect the Innocent has been flipped to Arnor Ravaged (Deadmen's Dike). */
  ravaged?: boolean;
  /** Angmar Awakened: Fend off Despair's cumulative reduction of each player's starting threat. */
  threatReduction?: number;
  /** Angmar Awakened: the characters Determination marked "determined". */
  determined?: string[];
  /** Angmar Awakened: the unique cards each seat cannot include in its deck (Escape from Mount Gram). */
  banned?: Record<number, string[]>;
  /** Angmar Awakened: the damage on each hero at the end of The Battle of Carn Dûm. */
  heroDamage?: Record<string, number>;
  /** Saga: the scenario whose campaign card resolution awaits the players' choices. */
  resolution?: ScenarioId | null;
  seatPenalties?: number[];
  heroes: string[];
  fallen: string[];
  threatPenalty: number;
  boons: string[];
  burdens: string[];
  permanent: Record<string, string[]>;
  prisoner: string | null;
  completed: {
    scenarioId: ScenarioId;
    score: number;
    rounds: number;
    /** The Dream-chaser campaign: the XP gained with this chapter's resolution. */
    xp?: number;
  }[];
  mendorSaved: boolean;
  /** Saga: the deck (seat index) each earned player-card boon joins at setup. */
  deckBoons?: Record<string, number>;
  /** Saga: burdens with a player card back, shuffled into these players' decks (seat indices). */
  deckBurdens?: Record<string, number[]>;
  /** Saga, hot-seat: each player's number of heroes in `heroes` (in seat order). */
  seatHeroes?: number[];
  /** Saga (Notes): the heroes taken captive at Breaking of the Fellowship. */
  captives?: string[];
  /**
   * Saga: each player's own permanent starting threat penalty (seat order),
   * added to threatPenalty: The Passage of the Marshes' +2.
   */
  playerPenalty?: number[];
  /**
   * Saga: boons earned copy by copy (Brace of Coneys): the deck (seat index)
   * each earned copy joins at setup, or null when it is left out.
   */
  boonCopies?: Record<string, (number | null)[]>;
  /** Saga (Notes): the enemies under The Black Gate after Journey to the Cross-roads, one code per copy. */
  blackGateEnemies?: string[];
  /** Saga: the players whose threat dial carried Overcome by Fear at the end of The Passing of the Grey Company. */
  threatDials?: number[];
  /** Saga (Notes): the resources on The Corsair Fleet at the end of The Siege of Gondor. */
  corsairFleet?: number;
  /** Saga: burdens earned in several copies (Wraith on Wings, one per player): the number of copies. */
  burdenCopies?: Record<string, number>;
  /** Saga (Notes): the resource tokens on The Black Gate when The Black Gate Opens ended. */
  blackGateTokens?: number;
  /** Saga: the campaign's end, chosen at Mount Doom: the One Ring destroyed (won) or kept (lost). */
  outcome?: "won" | "lost";
  /**
   * Saga: The Mountain of Fire's epic multiplayer mode as the campaign's grand
   * finale (The Black Gate Opens and Mount Doom at once). `teams` holds the
   * campaign seats at The Black Gate Opens (team 0) and at Mount Doom (team
   * 1), in each team's player order; `shared` the team each copy of a boon or
   * burden that both campaign cards' setups would use joins, as the
   * Ring-bearer's controller decides.
   */
  finale?: { teams: number[][]; shared: Record<string, number[]> };
}
export type Phase =
  | "setup"
  | "resource"
  | "planning"
  | "quest"
  | "staging"
  | "travel"
  | "encounter"
  | "defense"
  | "attack"
  | "refresh";
export interface Effect {
  /** Enemy whose resolving shadow caused this effect and its continuations. */
  shadowEnemyId?: string;
  /** Objective that must receive undefended damage from this attack. */
  damageTarget?: string;
  /** Printed attacks may explicitly omit their ordinary shadow deal. */
  noShadow?: boolean;
  revealOrigin?: "encounter" | "underworld" | "power" | "discard";
  /** Serializable event resolution retains paid costs and cancellation continuations. */
  effects?: Effect[];
  cancelledEffects?: Effect[];
  costEffects?: Effect[];
  /** Physical source owner when a controlled attachment has already left play. */
  owner?: number;
  player?: number;
  kind: string;
  target?: string;
  source?: string;
  code?: string;
  value?: number;
  count?: number;
  ids?: string[];
  text?: string;
  flag?: boolean;
}
export interface EscapeTest {
  phase: "preparing" | "committing" | "actions";
  source: string;
  participants: number[];
  cursor: number;
  committedIds: string[];
  count: number;
  attack: boolean;
  capture: boolean;
  continuation: Effect[];
  /** A test counting [defense] instead of [willpower] (The Dead Marshes' Nightmare Swarming Mosquitoes). */
  stat?: "defense";
  /** The card a Nightmare test's outcome concerns. */
  target?: string;
}
export interface Option {
  ability?: import("./player-ability-triggers").PlayerAbilityTrigger;
  id: string;
  label: string;
  detail?: string;
  code?: string;
  effects: Effect[];
}
export interface Choice {
  title: string;
  description?: string;
  options: Option[];
}
export interface LogEntry {
  player?: number;
  id: number;
  round: number;
  text: string;
  kind: "normal" | "good" | "danger" | "chapter";
}
export interface ResolutionStep {
  id: number;
  kind:
    | "reveal"
    | "shadow"
    | "effect"
    | "quest"
    | "combat"
    | "round"
    | "phase"
    | "action"
    | "setup";
  title: string;
  detail: string;
  cards: { code: string; label: string; instanceId?: string }[];
  changes: { label: string; before: string; after: string; code?: string }[];
  lines: LogEntry[];
  round: number;
  phase: Phase;
  player: number;
}
/**
 * How often the table waits for confirmation. "all" pauses on every recorded
 * event, "hidden" only for hidden information and losses, "decisions" never.
 */
export type ReviewMode = "all" | "hidden" | "decisions";
export interface GuidedFlow {
  nextId: number;
  pending: ResolutionStep | null;
  history: ResolutionStep[];
  mode?: ReviewMode;
}
export interface GameState {
  /** A saved early Ring decision resumes before opening hands/scenario initialization. */
  setupPending?: boolean;
  /**
   * The Fellowship event scenarios' advanced build, until the scenario is set
   * up (src/game/fellowship-advanced.ts).
   */
  fellowshipAdvanced?: true;
  /** Innermost printed player ability; retained across choices and nested responses. */
  playerAbilitySources?: { source: string; code: string }[];
  sailing?: import("./sailing").SailingState;
  /** The Dream-chaser campaign's state during a chapter. */
  dreamchaser?: import("./dreamchaser-campaign").DreamchaserGame;
  /**
   * The Dark of Mirkwood's campaign chapters (and Ranger Sense in a later
   * campaign): the state of the campaign card and boons during a game.
   */
  darkMirkwood?: import("./dark-mirkwood-campaign").DarkMirkwoodGame;
  /** The Ered Mithrin campaign's state during a chapter (campaign card, treasures, boons). */
  eredCampaign?: import("./ered-campaign").EredCampaignGame;
  /** The Ered Mithrin campaign: the Campaign Pool's cards from other scenarios. */
  eredPool?: import("./ered-campaign-pool").EredPoolState;
  /** Nightmare mode's lasting card effects. */
  nightmare?: import("./nightmare-core").NightmareCoreState &
    import("./nightmare-som").NightmareSomState &
    import("./nightmare-rhosgobel").NightmareRhosState &
    import("./nightmare-emyn").NightmareEmynState &
    import("./nightmare-pit").NightmarePitState &
    import("./nightmare-flight").NightmareFlightState &
    import("./nightmare-redhorn").NightmareRedhornState &
    import("./nightmare-rivendell").NightmareRivendellState &
    import("./nightmare-watcher").NightmareWatcherState &
    import("./nightmare-longdark").NightmareLongDarkState &
    import("./nightmare-foundations").NightmareFoundationsState &
    import("./nightmare-shadowflame").NightmareShadowFlameState &
    import("./nightmare-pelargir").NightmarePelargirState &
    import("./nightmare-ithilien").NightmareIthilienState &
    import("./nightmare-cairandros").NightmareCairAndrosState &
    import("./nightmare-steward").NightmareStewardState &
    import("./nightmare-druadan").NightmareDruadanState &
    import("./nightmare-amondin").NightmareAmonDinState &
    import("./nightmare-osgiliath").NightmareOsgiliathState &
    import("./nightmare-blood").NightmareBloodState &
    import("./nightmare-morgul").NightmareMorgulState &
    import("./nightmare-omm").NightmareOmmState &
    import("./nightmare-ddcd").NightmareDdcdState &
    import("./nightmare-tlm").NightmareTlmState &
    import("./nightmare-bofa").NightmareBofaState &
    import("./nightmare-fords").NightmareFordsState &
    import("./nightmare-catch").NightmareCatchState &
    import("./nightmare-fangorn").NightmareFangornState &
    import("./nightmare-dunland").NightmareDunlandState &
    import("./nightmare-trials").NightmareTrialsState &
    import("./nightmare-tharbad").NightmareTharbadState &
    import("./nightmare-nin").NightmareNinState &
    import("./nightmare-celeb").NightmareCelebState &
    import("./nightmare-crown").NightmareCrownState &
    import("./nightmare-trgs").NightmareRingSouthState &
    import("./nightmare-jitd").NightmareJourneyDarkState &
    import("./nightmare-botf").NightmareBreakingState &
    import("./nightmare-chetwood").NightmareChetwoodState &
    import("./nightmare-weather").NightmareWeatherState &
    import("./nightmare-dike").NightmareDikeState &
    import("./nightmare-uruk").NightmareUrukState &
    import("./nightmare-helm").NightmareHelmState &
    import("./nightmare-isengard").NightmareIsengardState &
    import("./nightmare-gram").NightmareGramState &
    import("./nightmare-ettenmoors").NightmareEttenState &
    import("./nightmare-rhudaur").NightmareRhudaurState &
    import("./nightmare-carn").NightmareCarnState &
    import("./nightmare-dread").NightmareDreadState &
    import("./nightmare-crossroads").NightmareCrossroadsState &
    import("./nightmare-shelob").NightmareShelobState &
    import("./nightmare-fate").NightmareFateState &
    import("./nightmare-stormcaller").NightmareStormcallerState &
    import("./nightmare-depths").NightmareDepthsState &
    import("./nightmare-temple").NightmareTempleState &
    import("./nightmare-drowned").NightmareDrownedState &
    import("./nightmare-cobas").NightmareCobasState &
    import("./nightmare-city").NightmareCityState;
  voyageBelegaer?: import("./voyage-belegaer-support").VoyageState;
  fateNumenor?: import("./fate-numenor-support").FateNumenorState;
  raidGreyHavens?: import("./raid-grey-havens-support").RaidGreyHavensState;
  stormcaller?: import("./stormcaller-support").StormcallerState;
  depths?: import("./depths-support").DepthsState;
  temple?: import("./temple-support").TempleState;
  drowned?: import("./drowned-support").DrownedState;
  cobas?: import("./cobas-support").CobasState;
  city?: import("./city-support").CityState;
  umbar?: import("./escape-umbar-support").EscapeUmbarState;
  desertCrossing?: import("./desert-crossing-support").DesertCrossingState;
  mordor?: import("./long-arm-mordor-support").MordorState;
  mumakil?: import("./mumakil-support").MumakilState;
  raceHarad?: import("./race-harad-support").RaceHaradState;
  beneathSands?: import("./beneath-sands-support").BeneathSandsState;
  blackSerpent?: import("./black-serpent-support").BlackSerpentState;
  cirithGurat?: import("./cirith-gurat-support").CirithGuratState;
  crossingsPoros?: import("./crossings-poros-support").CrossingsPorosState;
  wildsRhovanion?: import("./wilds-rhovanion-support").WildsRhovanionState;
  witheredHeath?: import("./withered-heath-types").WitheredHeathState;
  roamRhovanion?: import("./roam-rhovanion-types").RoamRhovanionState;
  fireNight?: import("./fire-night-types").FireNightState;
  ghostFramsburg?: import("./ghost-framsburg-types").GhostFramsburgState;
  mountGundabad?: import("./mount-gundabad-types").MountGundabadState;
  fateWilderland?: import("./fate-wilderland-types").FateWilderlandState;
  riverRunning?: import("./river-running-types").RiverRunningState;
  dangerDorwinion?: import("./danger-dorwinion-types").DangerDorwinionState;
  templeDoom?: import("./temple-doom-types").TempleDoomState;
  landSorrow?: import("./land-sorrow-types").LandSorrowState;
  landSorrowPlayers?: import("./land-sorrow-types").LandSorrowPlayersState;
  fortressNurn?: import("./fortress-nurn-types").FortressNurnState;
  fortressNurnPlayers?: import("./fortress-nurn-types").FortressNurnPlayersState;
  massing?: import("./massing-osgiliath-types").MassingState;
  weMustAway?: import("./we-must-away-types").WeMustAwayState;
  mistyMountains?: import("./misty-mountains-types").MistyMountainsState;
  dungeonsDeep?: import("./dungeons-deep-types").DungeonsDeepState;
  fliesSpiders?: import("./flies-spiders-types").FliesSpidersState;
  lonelyMountain?: import("./lonely-mountain-types").LonelyMountainState;
  battleFiveArmies?: import("./battle-five-armies-types").BattleFiveArmiesState;
  lakeTown?: import("./lake-town-types").LakeTownState;
  shadowPast?: import("./shadow-past-types").ShadowPastState;
  knifeDark?: import("./knife-dark-types").KnifeDarkState;
  flightFord?: import("./flight-ford-types").FlightFordState;
  stoneErech?: import("./stone-erech-types").StoneErechState;
  oldForest?: import("./old-forest-types").OldForestState;
  ringSouth?: import("./ring-south-types").RingSouthState;
  journeyDark?: import("./journey-dark-types").JourneyDarkState;
  breakingFellowship?: import("./breaking-fellowship-types").BreakingFellowshipState;
  fogBarrow?: import("./fog-barrow-types").FogBarrowState;
  urukHai?: import("./uruk-hai-types").UrukHaiState;
  helmsDeep?: import("./helms-deep-types").HelmsDeepState;
  roadIsengard?: import("./road-isengard-types").RoadIsengardState;
  passageMarshes?: import("./passage-marshes-types").PassageMarshesState;
  crossRoads?: import("./cross-roads-types").CrossRoadsState;
  shelobLair?: import("./shelob-lair-types").ShelobLairState;
  greyCompany?: import("./grey-company-types").GreyCompanyState;
  siegeGondor?: import("./siege-gondor-types").SiegeGondorState;
  pelennorFields?: import("./pelennor-fields-types").PelennorFieldsState;
  cirithUngol?: import("./cirith-ungol-types").CirithUngolState;
  blackGate?: import("./black-gate-types").BlackGateState;
  mountDoom?: import("./mount-doom-types").MountDoomState;
  oath?: import("./the-oath-types").OathState;
  ruinsBelegost?: import("./ruins-belegost-types").RuinsBelegostState;
  prancingPony?: import("./prancing-pony-types").PrancingPonyState;
  annuminas?: import("./annuminas-types").AnnuminasState;
  /**
   * Epic multiplayer mode (The Siege of Annúminas): this game's team, at
   * stage A, C or E (0, 1 or 2).
   */
  epicTeam?: number;
  /**
   * Epic multiplayer mode: the teams' games, held on the active team's state
   * (the other teams' games wait in it until their turn).
   */
  epic?: import("./epic").EpicState;
  /**
   * Epic multiplayer mode (The Mountain of Fire): In Darkness Bind Them, with
   * The Eye of Sauron in the staging area: in this round, characters cannot
   * be readied by player card effects.
   */
  epicBound?: number;
  attackDolGuldur?: import("./attack-dol-guldur-types").AttackDolGuldurState;
  caves?: import("./caves-nibin-dum-types").CavesState;
  wizardsQuest?: import("./wizards-quest-types").WizardsQuestState;
  woodlandRealm?: import("./woodland-realm-types").WoodlandRealmState;
  minesMoria?: import("./mines-moria-types").MinesMoriaState;
  escapeKhazad?: import("./escape-khazad-types").EscapeKhazadState;
  huntDreadnaught?: import("./hunt-dreadnaught-types").HuntDreadnaughtState;
  /** Transient: Wolves from Mordor being shuffled into the encounter deck. */
  massingShuffle?: string;
  ashMountains?: import("./ash-mountains-types").AshMountainsState;
  ashPlayers?: import("./ash-mountains-types").AshPlayersState;
  wainriders?: import("./wainriders-types").WainridersState;
  wainridersPlayers?: import("./wainriders-player-types").WainridersPlayersState;
  ulfast?: import("./ulfast-types").UlfastState;
  ulfastPlayers?: import("./ulfast-player-types").UlfastPlayersState;
  perilousVoyage?: import("./perilous-voyage-types").PerilousVoyageState;
  /** The Angmar Awakened campaign: its campaign-only cards' state during a chapter. */
  angmarCards?: {
    /** Protect the Innocent's (or Arnor Ravaged's) unit in the staging area. */
    innocent?: string;
    /** Mysterious Omens was defeated in this game (it leaves the Campaign Pool on a win). */
    omens?: boolean;
    /** The Permanent boons Mysterious Omens attached in this game (earned on a win). */
    skills?: { code: string; hero: string }[];
    /** Attachments whose once-per-game ability has been used. */
    spent?: string[];
    /** Cunning's +2 willpower, attack and defense until the end of the phase. */
    boosts?: {
      target: string;
      phase: string;
      round: number;
      stat?: "attack" | "defense";
      value?: number;
    }[];
    /** Deadmen's Dike: the burden attached to Thaurdir at random (pooled on a win). */
    thaurdir?: string;
    /** Fend off Despair: how many times it was defeated in this game. */
    despair?: number;
    /** Cards a campaign Setup added to the starting hand (kept through a mulligan). */
    setupHand?: string[];
    /** Loot the Dungeons: the boons each player took (pooled on a win). */
    loot?: { code: string; seat: number }[];
    /** Across the Ettenmoors: the set-aside Losing Time copies and the campaign card's resources. */
    losing?: { aside: number; clock: number };
    /** The Battle of Carn Dûm: the boons each player took into the opening hand (pooled on a win). */
    carnBoons?: { code: string; seat: number }[];
  };
  /** The Lord of the Rings campaign: pending The Ring Draws Them engagements and Mr. Underhill marks. */
  sagaCards?: {
    ringDraws: number;
    underhill: { enemy: string; player: number; round: number }[];
    /** Boons a cost removed from the Campaign Pool: recorded only after a win. */
    spent?: string[];
    /** Cards a campaign Setup added to a hand (kept through a mulligan). */
    setupHand?: string[];
    /** The Ring Goes South: the boon cards not chosen yet at setup. */
    southPending?: string[];
    /** Lust for the Ring outside The Ring Goes South: willpower 0 this round. */
    lustZero?: { id: string; round: number }[];
    /** Shadow of Fear: the characters whose text boxes are blank this round. */
    fear?: { round: number; ids: string[] };
    /** Overcome by Grief: heroes that cannot ready this round. */
    griefLock?: { id: string; round: number }[];
    /** Seat of Seeing: burdens removed from the Campaign Pool once the scenario is won. */
    cleared?: string[];
    /** Intimidation: the enemy that gets -2 defense for the current attack. */
    intimidated?: string;
    /** Palantír of Orthanc: the player who reveals 1 fewer card this quest phase. */
    palantir?: { player: number; round: number };
    /** Journey to the Cross-roads: the players who shuffled Brace of Coneys into their decks. */
    coneys?: number[];
    /**
     * Cards a campaign Setup shuffled into each player's deck after the
     * starting hands (seat order): held out of a mulligan.
     */
    lateDeck?: string[][];
    /** The Battle of the Pelennor Fields: the recorded Harad enemies set aside until stage 5B. */
    haradAside?: string[];
    /** The Battle of the Pelennor Fields: Aragorn, set aside with Andúril and Banner of Elendil. */
    aragornAside?: Unit;
    /** The Tower of Cirith Ungol: the Item boons each player set aside (their owners). */
    itemsAside?: { code: string; owner: number }[];
    /** The Tower of Cirith Ungol: the Item boons attached to Shagrat as guarded objectives (attachment ids). */
    guarded?: string[];
    /** Mount Doom: the resource tokens on the campaign card. */
    doomTokens?: number;
    /**
     * The Black Gate Opens: the first player controlled Gwaihir when the
     * hot-seat table's last fellowship was eliminated (its cards leave play
     * before the campaign card's resolution).
     */
    gwaihirAtLoss?: boolean;
    /** The Harad enemies of Journey to the Cross-roads in a later chapter: Captain of Harad's and Oliphaunt's round counters. */
    harad?: {
      captain?: { round: number; count: number };
      oliphaunt?: { round: number; damage: Record<string, number> };
    };
  };
  wrathRuin?: import("./wrath-ruin-types").WrathRuinState;
  burglarContract?: import("./burglar-contract-types").BurglarContractState;
  wrathRuinPlayers?: import("./wrath-ruin-player-types").WrathRuinPlayersState;
  shadowEastPlayers?: import("./shadow-east-player-types").ShadowEastPlayersState;
  /** Up to three copies of each Encounter design per player; never replenished on departure. */
  rangerReserves?: Record<number, number>;
  batch4WindReserves?: Record<number, number>;
  eredEagleReserves?: Record<number, number>;
  wrathBombadilReserves?: Record<number, number>;
  /** Selection survives defeat until the end of this quest phase. */
  sideQuestSelections?: Record<
    string,
    { id: string; code: string; defeated?: boolean; phase?: Phase }
  >;
  ringMaker?: import("./ring-maker-player").RingMakerState;
  isengard?: import("./voice-isengard").IsengardState;
  bloodGondor?: import("./blood-gondor-support").BloodGondorState;
  chetwood?: import("./chetwood-support").ChetwoodState;
  weatherHills?: import("./weather-hills-support").WeatherState;
  deadmensDike?: import("./deadmens-dike-support").DeadmensDikeState;
  wastesEriador?: import("./wastes-eriador-support").WastesState;
  mountGram?: import("./mount-gram-support").MountGramState;
  carnDum?: import("./carn-dum-support").CarnDumState;
  ettenmoors?: import("./ettenmoors-support").EttenmoorsState;
  rhudaur?: import("./rhudaur-support").RhudaurState;
  dreadRealm?: import("./dread-realm-support").DreadRealmState;
  /** Physical player hands hidden under the shared Lost in the Wilderness side quest. */
  encounterHiddenHands?: Record<string, Unit[]>;
  removedEncounter?: string[];
  /** Player cards attached to this player's threat dial, independent of characters. */
  threatAttachments?: Attachment[];
  antlered?: import("./antlered-support").AntleredState;
  celebrimbor?: import("./celebrimbor-support").CelebrimborState;
  ninEilph?: import("./nin-eilph-support").NinState;
  tharbad?: import("./tharbad-support").TharbadState;
  threeTrials?: import("./three-trials-support").ThreeTrialsState;
  dunlandTrap?: import("./dunland-trap-support").DunlandTrapState;
  fangorn?: import("./fangorn-support").FangornState;
  refreshReadied?: Record<number, string[]>;
  catchOrc?: import("./catch-orc-support").CatchOrcState;
  fordsIsen?: import("./fords-isen-support").FordsIsenState;
  morgulVale?: import("./morgul-vale-support").MorgulValeState;
  druadanForest?: import("./druadan-forest-support").DruadanForestState;
  amonDin?: import("./amon-din-support").AmonDinState;
  assaultOsgiliath?: import("./assault-osgiliath-support").AssaultOsgiliathState;
  foundationsStone?: import("./foundations-stone-support").FoundationsStoneState;
  stewardFear?: import("./steward-fear-support").StewardFearState;
  heirsNumenor?: import("./heirs-numenor").HeirsNumenorState;
  resolvingEvents?: {
    unit: Unit;
    fromHand?: boolean;
    player: number;
    destination:
      "discard" | "bottom" | "removed" | "victory" | "hand" | "spent";
  }[];
  /** Paid physical cards wait out mandatory cost triggers before entering play. */
  pendingPlayerPlays?: {
    unit: Unit;
    player: number;
    target?: string;
    effectiveCost: number;
    played: boolean;
    fromHand: boolean;
    bottom: boolean;
    amount: number;
  }[];
  shadowFlame?: { roundAttackBonus: number; heroCommittedRound?: number };
  longDark?: {
    adderDamagedIds: string[];
    locate?: { player: number; source: string; pass: Effect[]; fail: Effect[] };
  };
  watcherWater?: {
    setAside: string[];
    swampPlaced: Record<string, number>;
    doorsUsedRound?: number;
    thrashing?: { enemyId: string; attackerIds: string[]; players: number[] };
  };
  questAttachments?: Record<string, Attachment[]>;
  pendingQuestDefeat?: string;
  roadRivendell?: { gateEnemyId?: string; gateSeenRound?: number };
  redhorn?: {
    setAside: string[];
    snowstorms: number;
    fanuidholResolved?: boolean;
    fanuidholPaid?: string[];
    snowShadowIds?: string[];
  };
  /** Players still resolving their Oath of Eorl attacks before enemies. */
  earlyAttackPlayers?: number[];
  khazad?: {
    victoryCards: string[];
    questDeck: string[];
    activeQuest?: string;
    questSide?: "A" | "B";
    narrowIds?: string[];
    toolsFound?: boolean;
  };
  flow?: GuidedFlow;
  table?: {
    seats: PlayerSeat[];
    active: number;
    first: number;
    turn: number;
    passed: number[];
  };
  version: 2;
  scenarioId: ScenarioId;
  playMode: PlayMode;
  campaign: CampaignState | null;
  /** Immutable setup threat, retained when a starting hero leaves play. */
  startingThreat?: number;
  startingHeroes: string[];
  prisoner: Unit | null;
  captiveMendor: Unit | null;
  nazgulDefeated: boolean;
  stageRevealing: boolean;
  alliesPlayed: number;
  threatModifier: number;
  fog?: number;
  emynMuilTreacherySeen?: boolean;
  pendingWolfReturns?: string[];
  shackles: number;
  mendorBoost: boolean;
  campaignScarred: boolean;
  includeSupport: boolean;
  deckId: string;
  /** The complete custom player deck list, kept so campaigns and retries can rebuild it. */
  customDeck?: Record<string, number>;
  /** Official easy mode: each hero began with one extra resource. */
  easyMode?: boolean;
  /** Nightmare mode: the scenario's Nightmare Deck and setup card (docs/NIGHTMARE.md). */
  nightmareMode?: boolean;
  used: string[];
  standTogether: boolean;
  peek: string | null;
  seed: number;
  originalSeed: number;
  nextId: number;
  phase: Phase;
  round: number;
  threat: number;
  status: "playing" | "won" | "lost";
  reason: string;
  heroes: Unit[];
  allies: Unit[];
  hand: Unit[];
  deck: string[];
  discard: string[];
  removed: string[];
  encounterDeck: string[];
  encounterDiscard: string[];
  staging: Unit[];
  engaged: Unit[];
  activeLocation: Unit | null;
  extraActiveLocations?: Unit[];
  stage: number;
  branch: "unknown" | "beorn" | "spider";
  progress: number;
  victory: number;
  /** Physical identities placed in the shared victory display by player effects. */
  victoryCards?: string[];
  fallenThreat: number;
  committedIds: string[];
  questDebuff: number;
  faramir: number;
  gondor: boolean;
  eowynUsed: boolean;
  mulled: boolean;
  optionalEngagement: boolean;
  choice: Choice | null;
  queue: Effect[];
  /** An escape test suspends ordinary encounter/phase effects until resolved. */
  escapeTest?: EscapeTest;
  /** A Hide test suspends ordinary effects until its action window resolves. */
  hideTest?: import("./hide-test").HideTest;
  /** Failed Hide tests this round, for "this phase" and "this round" effects. */
  hideFailures?: import("./hide-test").HideFailure[];
  /** Scoped "as if engaged" attacks keep the enemy in its physical staging zone. */
  playerAttackContexts?: { enemyId: string; player: number }[];
  combat: {
    /** Ramming Speed tracks actual damage from this physical attack. */
    cobasRamming?: boolean;
    cityHoldLine?: import("./city-hold-line").CityHoldLineAttack;
    cityWatchShadows?: number;
    cityBelfalasShadows?: number;
    cityKilledAllyCosts?: number[];
    fateBottomOnAllyKill?: boolean;
    /** Each independently resolved Furious Rainstorm shadow applies on a kill. */
    templeRainOnKill?: number;
    voyageShiftOnCharacterKilled?: number;
    voyageShiftOnShipDamaged?: number;
    voyageExcessCopies?: number;
    voyageCharacterKilled?: boolean;
    voyageShipDamaged?: boolean;
    raidKilledCharacter?: boolean;
    mordorSavageShadows?: number;
    mordorAdditionalAttacks?: number;
    mordorDestroyedCharacter?: boolean;
    mumakilKilledCharacter?: boolean;
    mumakilSavageReturn?: boolean;
    raceHaradDestroyedCharacter?: boolean;
    raceHaradPursuerShadows?: number;
    raceHaradReturnToOrcs?: boolean;
    beneathSandsPoisonShadow?: boolean;
    blackSerpentKilled?: number;
    blackSerpentQuarter?: number;
    blackSerpentChaos?: boolean;
    porosKilled?: number;
    porosDangerShadows?: number;
    porosThreatShadows?: number;
    porosPoisonShadow?: boolean;
    wildsBlankShadow?: boolean;
    wildsDiscardAlly?: boolean;
    wildsCannotReady?: boolean;
    wildsGuardDefense?: number;
    desertPoisonShadow?: boolean;
    umbarKilled?: number;
    umbarInjuredShadows?: number;
    /** Printed Depths shadows continue only after this physical enemy attack. */
    depthsAfterAttack?: Effect[];
    raidFiresOnKill?: number;
    /** Every defender that actually took damage during this attack, including costs. */
    damagedDefenders?: string[];
    heathSpiderDamageIds?: string[];
    stewardRemoveTokensIfKilled?: boolean;
    heirsScrollDamage?: boolean;
    bloodTurnOnKill?: boolean;
    bloodKilledPlayers?: { player: number; shadows: boolean }[];
    timeOnKill?: number;
    extraAttacks?: number;
    chetwoodAllyKilled?: boolean;
    weatherCharacterKilled?: boolean;
    wastesNextPlayerAttacks?: number;
    wastesExtraAttacks?: number;
    wastesRemoveQuestOnKill?: number;
    wastesCharacterKilled?: boolean;
    gramCaptureDamage?: boolean;
    dreadKilled?: import("./dread-realm-support").DreadKilledCharacter[];
    dreadReanimateOnKill?: number;
    dreadRevealOnKill?: number;
    rhudaurProgressPerDamage?: number;
    rhudaurDestroyedWill?: number;
    rhudaurCovenantShadows?: number;
    carnFlipAfter?: number;
    carnExtraAttacks?: number;
    carnVileSearch?: number;
    carnKilledAllies?: string[];
    dikeDestroyedPlayers?: number[];
    dikeRevealOnCharacterKill?: number;
    dikeCharacterKilled?: boolean;
    weatherRuinsThreat?: number;
    chetwoodReturnOnAllyKill?: boolean;
    chetwoodReturnAfterAttack?: boolean;
    crownTimeOnKill?: number;
    celebExcessCopies?: number;
    celebCaptureDestroyed?: boolean;
    celebThreatCopies?: number;
    celebAllyCostCopies?: number;
    celebCapturedIds?: string[];
    ninLoseProgressOnKill?: boolean;
    ninKilledCharacter?: boolean;
    ninDefensePenalties?: Record<string, number>;
    tharbadDamageThreat?: number;
    trialsTimeOnKill?: number;
    trialsGuardianThreat?: number;
    fordsTimeOnKill?: number;
    fordsExtraAttacks?: number;
    morgulProgressOnKill?: boolean;
    morgulKilledCharacter?: boolean;
    amonDinKilledCharacter?: boolean;
    amonDinShadowVillagers?: number;
    osgiliathReturnIfKilled?: boolean;
    osgiliathUndefended?: boolean;
    redirectedToEnemy?: boolean;
    damageDealt?: number;
    defenseBonuses?: Record<string, number>;
    desperateDefenderIds?: string[];
    /** Each defending Beregond's damage as defenders were declared. */
    fwpBeregond?: Record<string, number>;
    enemyId: string;
    /** Original player attacked, independent of Sentinel defense or damage replacement. */
    attackPlayer?: number;
    /** Damage resolution began with a live attacker after declaration and shadows. */
    attackResolved?: boolean;
    /** This attack's fresh shadow must be discarded even if virtual engagement ends. */
    freshConsideredShadows?: boolean;
    defenderId: string | null;
    attackBonus: number;
    /** Each defender's defense is reduced by this much for the attack ("gets −X defense"). */
    defensePenalty?: number;
    /** An encounter shadow may redirect otherwise undefended damage. */
    undefendedTargetId?: string;
    riverPursuitOnKill?: number;
    dorwinionKilledCharacter?: boolean;
    dorwinionKilledAlly?: boolean;
    dorwinionUnderGuard?: number;
    doomUlchor?: boolean;
    doomTributeOnKill?: number;
    doomKilledCharacter?: boolean;
    ulfastAgent?: number;
    ulfastExcess?: number;
    ulfastUnderGuard?: number;
    ulfastKilled?: boolean;
    sorrowEnemy?: string;
    sorrowKilled?: boolean;
    sorrowExcess?: number;
    nurnEnemy?: string;
    nurnKilled?: boolean;
    nurnSoldier?: number;
    nurnUnderGuard?: number;
    massingEnemy?: string;
    massingKilled?: boolean;
    /** A Suspicious Crow shadows to shuffle back if this attack dealt damage. */
    wmaCrow?: number;
    wmaDamaged?: boolean;
    ommEnemy?: string;
    /** Chaos in the Cavern's shadow returns the attacker after its attack. */
    ommChaosReturn?: boolean;
    /** Bilbo's Magic Ring cancelled all damage from this attack. */
    ringCancel?: boolean;
    /** Balins whose once-per-attack response was used during this attack. */
    otdBalin?: string[];
    /** Weighed Down's shadow: a destroyed defender raises its controller's threat by 5. */
    fasWeighed?: boolean;
    /** Dark Bats damaged this character and attaches to it after the attack. */
    fasBats?: string;
    /** Hatred Rekindled shadow: the enemy attacks again after this attack. */
    bofaAgain?: boolean;
    /** Vanguard of Bolg shadow: a destroyed character clears the current quest. */
    bofaVanguard?: boolean;
    /** The Battle of Lake-town: this attack destroyed a character. */
    lakeKilled?: boolean;
    /** Dire Magnificence's shadow: Smaug engages the next player after a kill. */
    lakeLeap?: boolean;
    /** Reckless in His Rage's shadow: a kill resolves all burn damage. */
    lakeReckless?: boolean;
    /** The Master's Manor's shadow: a kill discards the defending player's hand. */
    lakeManor?: boolean;
    /** A Shadow of the Past: return the attacking enemy to the staging area after this attack. */
    spReturn?: boolean;
    /** Pathless Country's shadow: the enemy engages the next player and attacks. */
    spPathless?: boolean;
    /** Flight to the Ford: The Enemy is Upon Us!'s shadow (a kill removes the quest's progress). */
    ffUponUs?: boolean;
    /** Flight to the Ford: Pain Assailed Him's shadow (a kill reduces the Ring-bearer's life). */
    ffPain?: boolean;
    /** Flight to the Ford: this attack destroyed a character. */
    ffDestroyed?: boolean;
    /** The Stone of Erech: Banks of Morthond's shadow (a kill adds Night progress). */
    seBanks?: boolean;
    /** The Stone of Erech: this attack destroyed a character. */
    seDestroyed?: boolean;
    /** The Old Forest: Strange Woods' shadow (a kill raises each player's threat by 2). */
    otfStrange?: boolean;
    /** The Old Forest: this attack destroyed a character. */
    otfDestroyed?: boolean;
    /** The Old Forest: Ending and Failing's shadow returns the attacker to the staging area. */
    otfReturn?: boolean;
    /** This attack deals no damage (The Road Darkens' Frodo Baggins). */
    noDamage?: boolean;
    /** The Ring Goes South: Howling Warg's shadow (a kill damages an active location). */
    rgsHowling?: boolean;
    /** The Ring Goes South: this attack destroyed a character. */
    rgsDestroyed?: boolean;
    /** Journey in the Dark: Uruk from Mordor's shadow (a kill makes an additional attack). */
    jtdUruk?: boolean;
    /** Journey in the Dark: Fool of a Took!'s shadow (a kill reveals 1 card). */
    jtdFool?: boolean;
    /** Journey in the Dark: this attack destroyed a character. */
    jtdDestroyed?: boolean;
    /** Breaking of the Fellowship: Growing Threat's shadow moves the attacker after the attack. */
    btfGrowing?: boolean;
    /** Fog on the Barrow-downs: Chill Fog's and North Downs' shadows. */
    fbChill?: boolean;
    fbNorth?: boolean;
    /** Fog on the Barrow-downs: the controllers of the characters this attack destroyed. */
    fbVictims?: number[];
    /** The Uruk-hai: shadow effects that raise the pursuit value if this attack destroys a character. */
    uhKillPursuit?: number;
    /** The Uruk-hai: Saruman's Orders returns the attacker after a kill. */
    uhOrders?: boolean;
    /** The Uruk-hai: this attack destroyed a character. */
    uhKilled?: boolean;
    /** Helm's Deep: this attack destroyed a character. */
    hdKilled?: boolean;
    /** Helm's Deep: Scaling Ladders' progress if this attack destroys a character. */
    hdKillProgress?: number;
    /** The Road to Isengard: the players who discard a random card if this attack destroys a character. */
    riKillDiscard?: number[];
    /** The Passage of the Marshes: Groping Dead's shadow places a mire token if this attack destroys a character. */
    pomMireOnKill?: boolean;
    /** Journey to the Cross-roads: this attack destroyed a character. */
    jtcKilled?: boolean;
    /** Captain of Harad's shadow: a kill returns the attacker to the staging area. */
    jtcReturnOnKill?: boolean;
    /** Marching Up the Road's shadow: a kill places the attacker under The Black Gate. */
    jtcGateOnKill?: boolean;
    /** Arrows Thick in the Air's shadow: the attacker goes under The Black Gate after this attack. */
    jtcGateAfter?: boolean;
    /** Shelob's Lair: Morgul Orc's shadow discards a random card if this attack destroys a character. */
    slDiscardOnKill?: boolean;
    /** The Passing of the Grey Company: Faithless Dead's shadow, the attacking enemy loses Phantom for this attack. */
    gcNoPhantom?: boolean;
    /** The Siege of Gondor: Port of Pelargir's shadow, a character this attack damages cannot ready. */
    sgPort?: boolean;
    /** The Siege of Gondor: Haradrim Pirate's shadow, -1 defense for each damage on the defender. */
    sgPirate?: boolean;
    /** The Siege of Gondor: Raiding the Coasts' shadow, an attachment is discarded if a character is destroyed. */
    sgRaiding?: boolean;
    /** The Battle of the Pelennor Fields: Morgul Captain's shadow, return the attacker if it destroys a character. */
    pfReturnOnKill?: boolean;
    /** The Battle of the Pelennor Fields: Black Dart's shadow, attach it to a hero this attack damages. */
    pfDart?: boolean;
    /** The Battle of the Pelennor Fields: Spells of Ruin's shadow, 2 damage to Minas Tirith if it destroys a character. */
    pfRuin?: boolean;
    /** The Tower of Cirith Ungol: Uruk Soldier's shadow, return the attacker if it destroys a character. */
    cuReturnOnKill?: boolean;
    /** The Tower of Cirith Ungol: Evil Vigilance's shadow, reveal an encounter card if it destroys a character. */
    cuRevealOnKill?: boolean;
    /** The Black Gate Opens: Easterling Bowman's shadow, the attacker engages the next player and attacks. */
    bgNextPlayer?: boolean;
    /** The Black Gate Opens: Gorgoroth Hill-troll destroyed a character with this attack. */
    bgTrollKill?: boolean;
    /** The Ruins of Belegost: Orc of Ered Luin's shadow, the attacker engages the next player and attacks. */
    rbNextPlayer?: boolean;
    /** Murder at the Prancing Pony: Rising Body Count's shadow waits for a destroyed character. */
    ppBodyCount?: boolean;
    /** The Siege of Annúminas: Dúnedain of Annúminas' shadow defense bonus for this attack. */
    saDefense?: number;
    /** The Siege of Annúminas: The Hordes of Angmar's shadow waits for a destroyed character. */
    saRevealOnKill?: boolean;
    /** Attack on Dol Guldur: Blackened Woods' shadow waits for a destroyed character. */
    adgWoods?: boolean;
    /** The Caves of Nibin-Dûm: Cavern Warg's shadow waits for a destroyed character. */
    cavesReturnOnKill?: boolean;
    /** The Caves of Nibin-Dûm: Collapsed Mine's shadow raises threat by the damage dealt. */
    cavesThreat?: boolean;
    /** The Wizard's Quest: shadow effects waiting on this attack. */
    wqNoDefense?: boolean;
    wqDamagedDefense?: boolean;
    wqRevealOnKill?: boolean;
    wqThreatOnKill?: boolean;
    wqExhaustOnKill?: boolean;
    wqActiveOnKill?: boolean;
    wqReturnOnKill?: boolean;
    wqBats?: boolean;
    /** The Woodland Realm shadows: when the attack destroys a character. */
    wrRevealOnKill?: boolean;
    wrThreatOnKill?: boolean;
    wrExtraOnKill?: boolean;
    /** Pack of Wargs: an additional attack after this one, with no shadow card. */
    wrPackAttack?: boolean;
    /** The Mines of Moria shadows: when the attack destroys a character. */
    mmProgressOnKill?: boolean;
    mmLocationOnKill?: boolean;
    mmReturnOnKill?: boolean;
    /** Savage Werewolf: an additional attack after this one, with no shadow card. */
    mmSavageAttack?: boolean;
    /** Western Hall's shadow: a destroyed character reveals the top encounter card. */
    ekRevealOnKill?: boolean;
    /** Belfalas Shipyard's shadow: Pillage the attacking enemy gains for this attack. */
    hdPillage?: number;
    ashKilled?: boolean;
    ashWolf?: boolean;
    ashTroll?: boolean;
    ashExcess?: number;
    ashDiscardOnKill?: number;
    ashAttachmentOnKill?: number;
    wainRacerKilled?: boolean;
    wainReturnOnKill?: boolean;
    wainDamageOnKill?: number;
    wrathKilledPlayers?: number[];
    wrathReturnHighest?: number;
    wrathExtraAttacks?: number;
    wilderAssaultOnKill?: number;
    wilderKilledCharacter?: boolean;
    wilderPackAttacks?: number;
    wilderDiscardAlly?: number;
    /** The threat raised if this attack destroys a character: each player's for Southern Spur's shadow (The Lonely Mountain's Nightmare Deck), the defending player's for Sniffing and Hissing's (A Shadow of the Past's) and Outskirts of Archet's (Intruders in Chetwood's). */
    nmThreatOnKill?: number;
    /** A Nightmare enemy's Forced effect after its attack destroys a character resolved for this attack (Great Warg, Vengeful Hillman). */
    nmKillResolved?: boolean;
    /** Stifling Woods' shadow (Into Fangorn's Nightmare Deck): all progress leaves the current quest if this attack destroys a character, once for each copy. */
    nmClearOnKill?: number;
    /** Fangorn's Anger's shadow (Into Fangorn's Nightmare Deck): after this attack the attacker engages the player whose hero holds Mugash. */
    nmEngageCarrier?: number;
    /** Boar Clan Ambusher and its shadow (The Dunland Trap's Nightmare Deck) and Half-orc of Isengard's shadow (The Road to Isengard's): random hand discards if this attack destroys a character. */
    nmHandDiscardOnKill?: number;
    /** Raven Talisman's shadow (The Antlered Crown's Nightmare Deck): the defending player discards their hand and draws 3 cards if this attack destroys a character. */
    nmHandRefillOnKill?: number;
    /** Green-Hill Country's shadow (A Shadow of the Past's Nightmare Deck): after this attack the attacker engages the next player and makes an immediate attack, once for each copy. */
    nmEngageNext?: number;
    /** Blade Tip's shadow (A Knife in the Dark's Nightmare Deck): copies that attach to the defending character this attack damages. */
    nmBladeTip?: number;
    /** Ettendales' shadow (Flight to the Ford's Nightmare Deck): the Ring-bearer's life lost if this attack destroys a character. */
    nmLifeOnKill?: number;
    /** Misty Mountain Warg's shadow (The Ring Goes South's Nightmare Deck): 1 damage placed on an active location, once for each copy, if this attack destroys a character. */
    nmLocationOnKill?: number;
    /** Misty Mountain Warg's own attack (The Ring Goes South's Nightmare Deck): damage placed on each active location if this attack destroys a character. */
    nmLocationsOnKill?: number;
    /** A Nightmare layer's record that this attack's enemy destroyed a character (Breaking of the Fellowship's Isengard Tracker). */
    nmDestroyed?: boolean;
    /** Northern Chetwood's shadow (Intruders in Chetwood's Nightmare Deck): a card discarded at random from the defending player's hand for each point of damage this attack dealt, once for each copy; Orc of Thaurdir's (Escape from Mount Gram's): the top card of their captured deck instead. */
    nmDiscardPerDamage?: number;
    /** Thaurdir's Hunter (The Treachery of Rhudaur's Nightmare Deck): this attack is treated as undefended (no character can defend). */
    nmUndefended?: boolean;
    /** Malevolent Forces' shadow (The Treachery of Rhudaur's Nightmare Deck): all damage healed from each Undead enemy if this attack destroys a character, once for each copy. */
    nmUndeadHealOnKill?: number;
    /** Life Drain's shadow (The Treachery of Rhudaur's Nightmare Deck): copies that attach to Thaurdir if this attack destroys a character. */
    nmLifeDrain?: number;
    /** Orc Wight's shadow (The Battle of Carn Dûm's Nightmare Deck): the attacker returns to the staging area after this attack. */
    nmReturnAfter?: number;
    /** Power Beyond Death's shadow (The Dread Realm's Nightmare Deck): copies that attach to the main quest if this attack destroys a character. */
    nmPowerOnKill?: number;
    /** All is Lost's shadow (The Dread Realm's Nightmare Deck): the Reanimated Dead attacks again after this attack, once for each copy. */
    nmAttackAgain?: number;
    /** Rot and Vapors' shadow (The Passage of the Marshes' Nightmare Deck): mire tokens placed on the active location if this attack destroys a character, once for each copy. */
    nmMireOnKill?: number;
    /** Rotting Thing (The Passage of the Marshes' Nightmare Deck): the excess points of combat damage its attack dealt. */
    nmExcess?: number;
    /** Growing Stench's shadow on Shelob (Shelob's Lair's Nightmare Deck): resources placed on her if this attack destroys a character, once for each copy. */
    nlrStench?: number;
    /** Infiltration's shadow (Raid on the Grey Havens' Nightmare Deck): the attack's damage to a defender is dealt to an Aflame location instead. */
    nrdInfiltration?: boolean;
    /** Sahír's Getting Away!'s shadow (Flight of the Stormcaller's Nightmare Deck): progress on the Stormcaller's quest stage if this attack damages a Ship objective, once for each copy. */
    nfcGetaway?: number;
    /** King's Knight's shadow (Temple of the Deceived's Nightmare Deck): if this attack deals no damage, the attacker returns to the staging area after it. */
    ntdKnightReturn?: boolean;
    /** City Under Siege's shadow (A Storm on Cobas Haven's Nightmare Deck): the attacker, guarding an objective, returns to the staging area after this attack. */
    ncbReturn?: boolean;
    /** Inspiring Fury's shadow (The City of Corsairs' Nightmare Deck): shadow effects cannot be canceled during this attack. */
    ncoFury?: boolean;
    /** Raise the Alarm!'s shadow (The City of Corsairs' Nightmare Deck): after this attack, the Raider gets a resource for each damage it dealt, once for each copy. */
    ncoAlarm?: number;
    defenderIds?: string[];
    ignoreDefense?: boolean;
    returnToStaging?: boolean;
    returnWolf?: boolean;
    immediate?: boolean;
    immediatePreviousAttacked?: boolean;
    /** Suspended physical shadows are restored after a nested immediate attack. */
    immediatePreviousShadows?: string[];
    immediatePreviousFaceupShadows?: boolean[];
    immediatePreviousRevealedShadowCount?: number;
    immediatePreviousShadowCancelsDamage?: boolean;
    immediatePreviousShadowCancelsCombatDamage?: boolean;
    immediatePendingDeclaration?: boolean;
    cancelEnemyDamage?: boolean;
    cancelCombatDamage?: boolean;
  } | null;
  suspendedCombats: NonNullable<GameState["combat"]>[];
  log: LogEntry[];
  lastReveal: string | null;
  lastQuest: {
    will: number;
    threat: number;
    net: number;
    stat?: "will" | "attack" | "defense";
  } | null;
}
export type Action =
  | { type: "CONTINUE"; stepId: number }
  | { type: "SET_REVIEW_MODE"; mode: ReviewMode }
  | { type: "SELECT_SEAT"; seat: number }
  | {
      type:
        | "KEEP"
        | "MULLIGAN"
        | "NEXT"
        | "COMMIT"
        | "END_ATTACKS"
        | "RESOLVE_ESCAPE"
        | "RESOLVE_SAILING"
        | "RESOLVE_HIDE";
    }
  | { type: "TOGGLE_QUEST"; id: string }
  | { type: "CHOOSE"; id: string }
  | {
      type: "PLAY";
      id: string;
      target?: string;
      payment?: Record<string, number>;
      amount?: number;
    }
  | { type: "ABILITY"; id: string; attachmentId?: string }
  | {
      type: "PLAY_DISCARD";
      index: number;
      target?: string;
      payment?: Record<string, number>;
      amount?: number;
    }
  | {
      /** Gandalf (The Road Darkens): play the faceup top card of the deck. */
      type: "PLAY_DECK";
      target?: string;
      payment?: Record<string, number>;
      amount?: number;
    }
  | { type: "TRAVEL" | "ENGAGE"; id: string }
  | { type: "CLAIM"; id: string; heroId: string }
  | {
      type: "DEFEND";
      enemyId: string;
      defenderId: string | null;
      defenderIds?: string[];
    }
  | { type: "ATTACK"; enemyId: string; attackerIds: string[] };

export type SeatConfig = {
  heroes: string[];
  deckId: string;
  /** A custom 50-card list; when present the seat's deckId is recorded as "custom". */
  cards?: Record<string, number>;
};
export type PlayerSeat = Pick<
  GameState,
  | "deckId"
  | "customDeck"
  | "startingHeroes"
  | "startingThreat"
  | "threat"
  | "threatAttachments"
  | "heroes"
  | "allies"
  | "hand"
  | "deck"
  | "discard"
  | "removed"
  | "engaged"
  | "fallenThreat"
  | "committedIds"
  | "faramir"
  | "eowynUsed"
  | "mulled"
  | "optionalEngagement"
  | "shackles"
  | "peek"
  | "used"
  | "standTogether"
> & { eliminated: boolean };
