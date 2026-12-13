// ============================================================================
// PROJECT NOVA — 25-STAGE GAMING & CYBER-OPS PYTHON PROGRESSION
// 5 Worlds • 25 Visual Stages • 3-Tier Difficulty Engine (Vibe Coder | Beginner | Intermediate)
// ============================================================================

export type MicroGameType =
  | 'slot-snapper'
  | 'live-debugger'
  | 'output-racer'
  | 'sequence-stacker';

export type WidgetScenarioType =
  | 'cyber-deck'
  | 'game-shield'
  | 'firewall-gate'
  | 'radar-scan'
  | 'inventory-hotbar'
  | 'reactor-core'
  | 'uplink-comms'
  | 'xp-streak';

export type NormalizedDifficulty = 'Beginner' | 'Vibe Coder' | 'Intermediate';
export type DifficultyTier = 'vibecoder' | 'beginner' | 'intermediate';

export interface MemoryWatchItem {
  name: string;
  initialValue: string;
  correctFinalValue: string;
  wrongFinalValue: string;
  typeLabel: 'int' | 'float' | 'str' | 'bool' | 'list' | 'func' | 'dict';
}

export interface CodeLineTemplate {
  lineNumber: number;
  indent: number;
  segments: Array<
    | {
        kind: 'text';
        content: string;
        tokenType?: 'keyword' | 'variable' | 'operator' | 'literal' | 'comment' | 'function';
      }
    | { kind: 'slot'; slotId: string; placeholder: string }
    | { kind: 'bug-chip'; slotId: string; brokenText: string }
  >;
  explanationOnTrace: string;
}

export interface ChipOption {
  id: string;
  label: string;
  beginnerSubLabel?: string;
  targetSlotId?: string;
  wrongConsequenceTitle?: string;
  wrongConsequenceDetail?: string;
  wrongWidgetStateValue?: string;
  wrongWidgetStatusBadge?: string;
}

export interface DifficultyTuningConfig {
  openSlots: string[];
  prefilledSlots: Record<string, string>;
  chips: ChipOption[];
  hintAutoOpen: boolean;
}

export interface PuzzleStep {
  id: string;
  levelId: number;
  stepIndex: number;
  gameType: MicroGameType;
  difficultyStage:
    | 'Stage 1: Instant Recognition'
    | 'Stage 2: Cause & Effect'
    | 'Stage 3: Boss Feature Build';
  scenarioBadge: string;
  title: string;
  promptInstruction: string;
  beginnerPlainEnglishBridge: string;
  csConceptTag: string;
  csPedagogyNote: string;
  widgetType: WidgetScenarioType;
  widgetInitialState: {
    primaryLabel: string;
    primaryValue: string;
    secondaryLabel: string;
    secondaryValue: string;
    statusBadge: string;
  };
  widgetSuccessState: {
    primaryValue: string;
    secondaryValue: string;
    statusBadge: string;
    consoleOutput: string;
  };
  widgetDefaultFailState: {
    primaryValue: string;
    secondaryValue: string;
    statusBadge: string;
    consoleOutput: string;
    consequenceReason: string;
  };
  memoryWatch: MemoryWatchItem[];
  codeLines: CodeLineTemplate[];
  correctSlotMap: Record<string, string>;
  correctSequenceOrder?: string[];
  chipOptions: ChipOption[];
  difficultyTuning: Record<DifficultyTier, DifficultyTuningConfig>;
  visualHint: string;
  xpReward: number;
}

export interface CompiledPuzzleStep extends PuzzleStep {
  autoFilledSlots: Record<string, string>;
  autoExpandHint: boolean;
  showPlainEnglishBridge: boolean;
  openSlots: string[];
  prefilledSlots: Record<string, string>;
  chips: ChipOption[];
  hintAutoOpen: boolean;
  ramWatch: MemoryWatchItem[];
  consoleSuccess: string;
}

export interface LevelCurriculum {
  levelId: number;
  levelNumberLabel: string;
  title: string;
  subtitle: string;
  csMilestoneSummary: string;
  isFreeTier: boolean;
  puzzles: PuzzleStep[];
}

export function normalizeDifficultyTier(raw: string | null | undefined): NormalizedDifficulty {
  if (!raw) return 'Beginner';
  const lower = raw.toLowerCase().replace(/[\s_-]/g, '');
  if (lower.includes('vibe') || lower.includes('ai') || lower.includes('builder')) {
    return 'Vibe Coder';
  }
  if (lower.includes('inter') || lower.includes('adv') || lower.includes('pro')) {
    return 'Intermediate';
  }
  return 'Beginner';
}

export function normalizeDifficultyKey(raw: string | null | undefined): DifficultyTier {
  if (!raw) return 'beginner';
  const lower = raw.toLowerCase().replace(/[\s_-]/g, '');
  if (lower.includes('vibe') || lower.includes('ai') || lower.includes('builder')) {
    return 'vibecoder';
  }
  if (lower.includes('inter') || lower.includes('adv') || lower.includes('pro')) {
    return 'intermediate';
  }
  return 'beginner';
}

export function getStageForDifficulty(
  levelId: number,
  stepIndex: number,
  difficultyMode: string | null | undefined
): CompiledPuzzleStep {
  const safeLevel = Math.max(1, Math.min(10, levelId));
  const safeStep = Math.max(0, Math.min(4, stepIndex));
  const levelData = PYTHON_LEVELS.find((l) => l.levelId === safeLevel) || PYTHON_LEVELS[0];
  const rawStep = levelData.puzzles[safeStep] || levelData.puzzles[0];
  const key = normalizeDifficultyKey(difficultyMode);
  const tuning = rawStep.difficultyTuning[key] || rawStep.difficultyTuning.beginner;

  return {
    ...rawStep,
    autoFilledSlots: tuning.prefilledSlots,
    prefilledSlots: tuning.prefilledSlots,
    openSlots: tuning.openSlots,
    chipOptions: tuning.chips,
    chips: tuning.chips,
    autoExpandHint: tuning.hintAutoOpen,
    hintAutoOpen: tuning.hintAutoOpen,
    showPlainEnglishBridge: true,
    ramWatch: rawStep.memoryWatch,
    consoleSuccess: rawStep.widgetSuccessState.consoleOutput,
  };
}

export function compilePuzzleForUser(
  rawStep: PuzzleStep,
  tier: NormalizedDifficulty,
  _userSeed?: string
): CompiledPuzzleStep {
  return getStageForDifficulty(rawStep.levelId, rawStep.stepIndex, tier);
}

export const PYTHON_LEVELS: LevelCurriculum[] = [
  {
    "levelId": 1,
    "levelNumberLabel": "01",
    "title": "Foundations & Variables",
    "subtitle": "Object binding & state updates",
    "csMilestoneSummary": "Master variable assignment, numbers, comments, and console print output.",
    "isFreeTier": true,
    "puzzles": [
      {
        "id": "py-l1-s0",
        "levelId": 1,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 01 • STAGE 01",
        "title": "Boot Sequence",
        "promptInstruction": "Help Koda show \"SYSTEM ONLINE\" on the terminal screen to boot up the deck.",
        "beginnerPlainEnglishBridge": "print() displays whatever text you put inside the parentheses onto the screen.",
        "csConceptTag": "Screen Output (print)",
        "csPedagogyNote": "In Plain English: print() displays whatever text you put inside the parentheses onto the screen.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Deck Terminal",
          "primaryValue": "OFFLINE",
          "secondaryLabel": "Boot Stream",
          "secondaryValue": "Awaiting signal...",
          "statusBadge": "STANDBY"
        },
        "widgetSuccessState": {
          "primaryValue": "ONLINE",
          "secondaryValue": "Stream connected",
          "statusBadge": "ACTIVE",
          "consoleOutput": "SYSTEM ONLINE"
        },
        "widgetDefaultFailState": {
          "primaryValue": "ERR_HALT",
          "secondaryValue": "Syntax error",
          "statusBadge": "GLITCH",
          "consoleOutput": "NameError: name 'echo' is not defined",
          "consequenceReason": "Command not recognized by Python terminal"
        },
        "memoryWatch": [
          {
            "name": "boot_status",
            "initialValue": "OFFLINE",
            "correctFinalValue": "\"SYSTEM ONLINE\"",
            "wrongFinalValue": "ERR_HALT",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "# Boot up the cyber-deck terminal",
                "tokenType": "comment"
              }
            ],
            "explanationOnTrace": "Comment line skipped by interpreter."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "("
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ")"
              }
            ],
            "explanationOnTrace": "print() displays the string on screen."
          }
        ],
        "correctSlotMap": {
          "slot_1": "print",
          "slot_2": "\"SYSTEM ONLINE\""
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "\"SYSTEM ONLINE\""
            },
            "chips": [
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "show text"
              },
              {
                "id": "input",
                "label": "input",
                "beginnerSubLabel": "ask user"
              },
              {
                "id": "echo",
                "label": "echo",
                "beginnerSubLabel": "not Python"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "show text"
              },
              {
                "id": "\"SYSTEM ONLINE\"",
                "label": "\"SYSTEM ONLINE\"",
                "beginnerSubLabel": "boot message"
              },
              {
                "id": "input",
                "label": "input",
                "beginnerSubLabel": "ask user"
              },
              {
                "id": "SYSTEM ONLINE",
                "label": "SYSTEM ONLINE",
                "beginnerSubLabel": "missing quotes"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "show text"
              },
              {
                "id": "\"SYSTEM ONLINE\"",
                "label": "\"SYSTEM ONLINE\"",
                "beginnerSubLabel": "string text"
              },
              {
                "id": "input",
                "label": "input",
                "beginnerSubLabel": "read keyboard"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "exit function"
              },
              {
                "id": "SYSTEM ONLINE",
                "label": "SYSTEM ONLINE",
                "beginnerSubLabel": "unquoted error"
              },
              {
                "id": "echo",
                "label": "echo",
                "beginnerSubLabel": "shell command"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: print() displays whatever text you put inside the parentheses onto the screen.",
        "xpReward": 15,
        "chipOptions": [
          {
            "id": "print",
            "label": "print",
            "beginnerSubLabel": "show text"
          },
          {
            "id": "\"SYSTEM ONLINE\"",
            "label": "\"SYSTEM ONLINE\"",
            "beginnerSubLabel": "boot message"
          },
          {
            "id": "input",
            "label": "input",
            "beginnerSubLabel": "ask user"
          },
          {
            "id": "SYSTEM ONLINE",
            "label": "SYSTEM ONLINE",
            "beginnerSubLabel": "missing quotes"
          }
        ]
      },
      {
        "id": "py-l1-s1",
        "levelId": 1,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 01 • STAGE 02",
        "title": "Agent Callsign",
        "promptInstruction": "Help Koda save the callsign \"SHADOW_7\" inside agent_id so the radar can track Koda.",
        "beginnerPlainEnglishBridge": "Think of agent_id like a labeled storage box. Use = to put text (wrapped in quotes) inside that box.",
        "csConceptTag": "Saving Text (=)",
        "csPedagogyNote": "In Plain English: Think of agent_id like a labeled storage box. Use = to put text (wrapped in quotes) inside that box.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Operative Radar",
          "primaryValue": "NO_CALLSIGN",
          "secondaryLabel": "Tracking Ping",
          "secondaryValue": "Awaiting ID...",
          "statusBadge": "SCANNING"
        },
        "widgetSuccessState": {
          "primaryValue": "SHADOW_7",
          "secondaryValue": "Signal locked",
          "statusBadge": "TRACKED",
          "consoleOutput": "SHADOW_7"
        },
        "widgetDefaultFailState": {
          "primaryValue": "ERR_UNBOUND",
          "secondaryValue": "Callsign missing",
          "statusBadge": "LOST",
          "consoleOutput": "NameError: name 'SHADOW_7' is not defined",
          "consequenceReason": "Missing quotes around callsign text"
        },
        "memoryWatch": [
          {
            "name": "agent_id",
            "initialValue": "undefined",
            "correctFinalValue": "\"SHADOW_7\"",
            "wrongFinalValue": "ERR_UNBOUND",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "# Set your operative callsign",
                "tokenType": "comment"
              }
            ],
            "explanationOnTrace": "Comment ignored during execution."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "agent_id "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              }
            ],
            "explanationOnTrace": "Stores string into variable box."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(agent_id)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Outputs stored agent callsign."
          }
        ],
        "correctSlotMap": {
          "slot_1": "=",
          "slot_2": "\"SHADOW_7\""
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "="
            },
            "chips": [
              {
                "id": "\"SHADOW_7\"",
                "label": "\"SHADOW_7\"",
                "beginnerSubLabel": "text in quotes"
              },
              {
                "id": "SHADOW_7",
                "label": "SHADOW_7",
                "beginnerSubLabel": "missing quotes"
              },
              {
                "id": "777",
                "label": "777",
                "beginnerSubLabel": "number"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "save into box"
              },
              {
                "id": "\"SHADOW_7\"",
                "label": "\"SHADOW_7\"",
                "beginnerSubLabel": "callsign text"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "check match"
              },
              {
                "id": "SHADOW_7",
                "label": "SHADOW_7",
                "beginnerSubLabel": "missing quotes"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "store value"
              },
              {
                "id": "\"SHADOW_7\"",
                "label": "\"SHADOW_7\"",
                "beginnerSubLabel": "string text"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "compare values"
              },
              {
                "id": ":",
                "label": ":",
                "beginnerSubLabel": "type hint only"
              },
              {
                "id": "SHADOW_7",
                "label": "SHADOW_7",
                "beginnerSubLabel": "NameError"
              },
              {
                "id": "'SHADOW_7",
                "label": "'SHADOW_7",
                "beginnerSubLabel": "unclosed quote"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Think of agent_id like a labeled storage box. Use = to put text (wrapped in quotes) inside that box.",
        "xpReward": 15,
        "chipOptions": [
          {
            "id": "=",
            "label": "=",
            "beginnerSubLabel": "save into box"
          },
          {
            "id": "\"SHADOW_7\"",
            "label": "\"SHADOW_7\"",
            "beginnerSubLabel": "callsign text"
          },
          {
            "id": "==",
            "label": "==",
            "beginnerSubLabel": "check match"
          },
          {
            "id": "SHADOW_7",
            "label": "SHADOW_7",
            "beginnerSubLabel": "missing quotes"
          }
        ]
      },
      {
        "id": "py-l1-s2",
        "levelId": 1,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 01 • STAGE 03",
        "title": "Shield & Crit Stats",
        "promptInstruction": "Help Koda set shield_hp to 100 and crit_mult to 1.5 so armor stats are ready for battle.",
        "beginnerPlainEnglishBridge": "Numbers do NOT use quotes in Python. Leaving quotes off lets Python multiply 100 * 1.5 cleanly.",
        "csConceptTag": "Whole & Decimal Numbers",
        "csPedagogyNote": "In Plain English: Numbers do NOT use quotes in Python. Leaving quotes off lets Python multiply 100 * 1.5 cleanly.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Armor Generator",
          "primaryValue": "0 HP",
          "secondaryLabel": "Multiplier",
          "secondaryValue": "1.0x",
          "statusBadge": "UNPOWERED"
        },
        "widgetSuccessState": {
          "primaryValue": "150.0 PWR",
          "secondaryValue": "Shield charged",
          "statusBadge": "ACTIVE",
          "consoleOutput": "150.0"
        },
        "widgetDefaultFailState": {
          "primaryValue": "0.0 PWR",
          "secondaryValue": "Type mismatch",
          "statusBadge": "DRAINED",
          "consoleOutput": "TypeError: can't multiply sequence by non-int of type 'float'",
          "consequenceReason": "Quoted numbers turn into text instead of math values"
        },
        "memoryWatch": [
          {
            "name": "shield_hp",
            "initialValue": "0",
            "correctFinalValue": "100",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          },
          {
            "name": "crit_mult",
            "initialValue": "1.0",
            "correctFinalValue": "1.5",
            "wrongFinalValue": "1.0",
            "typeLabel": "float"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "# Set shield power and critical hit boost",
                "tokenType": "comment"
              }
            ],
            "explanationOnTrace": "Comment explaining armor stats."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "shield_hp = "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              }
            ],
            "explanationOnTrace": "Assigns integer value 100."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "crit_mult = "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              }
            ],
            "explanationOnTrace": "Assigns float multiplier 1.5."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(shield_hp * crit_mult)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Multiplies numbers and prints result."
          }
        ],
        "correctSlotMap": {
          "slot_1": "100",
          "slot_2": "1.5"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "100"
            },
            "chips": [
              {
                "id": "1.5",
                "label": "1.5",
                "beginnerSubLabel": "decimal number"
              },
              {
                "id": "\"1.5\"",
                "label": "\"1.5\"",
                "beginnerSubLabel": "text string"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "zero"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "100",
                "label": "100",
                "beginnerSubLabel": "whole number"
              },
              {
                "id": "1.5",
                "label": "1.5",
                "beginnerSubLabel": "decimal number"
              },
              {
                "id": "\"100\"",
                "label": "\"100\"",
                "beginnerSubLabel": "text string"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "empty"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "100",
                "label": "100",
                "beginnerSubLabel": "integer"
              },
              {
                "id": "1.5",
                "label": "1.5",
                "beginnerSubLabel": "float decimal"
              },
              {
                "id": "\"100\"",
                "label": "\"100\"",
                "beginnerSubLabel": "string trap"
              },
              {
                "id": "\"1.5\"",
                "label": "\"1.5\"",
                "beginnerSubLabel": "string trap"
              },
              {
                "id": "100.0",
                "label": "100.0",
                "beginnerSubLabel": "float"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "zero"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Numbers do NOT use quotes in Python. Leaving quotes off lets Python multiply 100 * 1.5 cleanly.",
        "xpReward": 20,
        "chipOptions": [
          {
            "id": "100",
            "label": "100",
            "beginnerSubLabel": "whole number"
          },
          {
            "id": "1.5",
            "label": "1.5",
            "beginnerSubLabel": "decimal number"
          },
          {
            "id": "\"100\"",
            "label": "\"100\"",
            "beginnerSubLabel": "text string"
          },
          {
            "id": "0",
            "label": "0",
            "beginnerSubLabel": "empty"
          }
        ]
      },
      {
        "id": "py-l1-s3",
        "levelId": 1,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 01 • STAGE 04",
        "title": "Stealth Notes",
        "promptInstruction": "Help Koda turn the loud siren line into a note using # so Python skips it and keeps Koda hidden.",
        "beginnerPlainEnglishBridge": "Putting # at the start of a line turns it into a human note that Python completely ignores.",
        "csConceptTag": "Skipping Lines (#)",
        "csPedagogyNote": "In Plain English: Putting # at the start of a line turns it into a human note that Python completely ignores.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Stealth Camo",
          "primaryValue": "COMPROMISED",
          "secondaryLabel": "Siren Detector",
          "secondaryValue": "Active siren",
          "statusBadge": "ALERT"
        },
        "widgetSuccessState": {
          "primaryValue": "CLOAKED",
          "secondaryValue": "Silent operation",
          "statusBadge": "STEALTH",
          "consoleOutput": "STEALTH ACTIVE"
        },
        "widgetDefaultFailState": {
          "primaryValue": "DETECTED",
          "secondaryValue": "Alarm blaring",
          "statusBadge": "COMPROMISED",
          "consoleOutput": "ALARM: Siren triggered at coordinates",
          "consequenceReason": "Uncommented code triggered the loud siren"
        },
        "memoryWatch": [
          {
            "name": "stealth_mode",
            "initialValue": "True",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "stealth_mode = True",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Enables stealth flag."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " trigger_loud_siren()"
              }
            ],
            "explanationOnTrace": "Comment prefix disables this function call."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"STEALTH ACTIVE\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Outputs stealth confirmation."
          }
        ],
        "correctSlotMap": {
          "slot_1": "#"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "#",
                "label": "#",
                "beginnerSubLabel": "Python note"
              },
              {
                "id": "//",
                "label": "//",
                "beginnerSubLabel": "wrong language"
              },
              {
                "id": "!",
                "label": "!",
                "beginnerSubLabel": "invalid"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "#",
                "label": "#",
                "beginnerSubLabel": "skip this line"
              },
              {
                "id": "//",
                "label": "//",
                "beginnerSubLabel": "JS style"
              },
              {
                "id": "--",
                "label": "--",
                "beginnerSubLabel": "SQL style"
              },
              {
                "id": "!",
                "label": "!",
                "beginnerSubLabel": "invalid"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "#",
                "label": "#",
                "beginnerSubLabel": "Python comment"
              },
              {
                "id": "//",
                "label": "//",
                "beginnerSubLabel": "C/JS comment"
              },
              {
                "id": "--",
                "label": "--",
                "beginnerSubLabel": "SQL comment"
              },
              {
                "id": "/*",
                "label": "/*",
                "beginnerSubLabel": "block comment"
              },
              {
                "id": ";",
                "label": ";",
                "beginnerSubLabel": "assembly note"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Putting # at the start of a line turns it into a human note that Python completely ignores.",
        "xpReward": 20,
        "chipOptions": [
          {
            "id": "#",
            "label": "#",
            "beginnerSubLabel": "skip this line"
          },
          {
            "id": "//",
            "label": "//",
            "beginnerSubLabel": "JS style"
          },
          {
            "id": "--",
            "label": "--",
            "beginnerSubLabel": "SQL style"
          },
          {
            "id": "!",
            "label": "!",
            "beginnerSubLabel": "invalid"
          }
        ]
      },
      {
        "id": "py-l1-s4",
        "levelId": 1,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 01 • STAGE 05",
        "title": "Reactor Energy Check",
        "promptInstruction": "Help Koda start with 100 energy, subtract 35 from an enemy hit, then add 50 from a battery cell.",
        "beginnerPlainEnglishBridge": "Python runs line by line—first subtracting 35 from 100 (leaving 65), then adding 50 (giving 115).",
        "csConceptTag": "Updating Numbers (+, -)",
        "csPedagogyNote": "In Plain English: Python runs line by line—first subtracting 35 from 100 (leaving 65), then adding 50 (giving 115).",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Core Cell",
          "primaryValue": "100 PWR",
          "secondaryLabel": "Stability",
          "secondaryValue": "Fluctuating",
          "statusBadge": "ONLINE"
        },
        "widgetSuccessState": {
          "primaryValue": "115 PWR",
          "secondaryValue": "Core fully energized",
          "statusBadge": "OPTIMAL",
          "consoleOutput": "115"
        },
        "widgetDefaultFailState": {
          "primaryValue": "ERR PWR",
          "secondaryValue": "Math overflow",
          "statusBadge": "MELTDOWN",
          "consoleOutput": "TypeError: unsupported operand type(s)",
          "consequenceReason": "Wrong operators depleted reactor energy"
        },
        "memoryWatch": [
          {
            "name": "energy",
            "initialValue": "100",
            "correctFinalValue": "115",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "energy = 100",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Initializes energy pool to 100."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "energy = energy "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " 35"
              }
            ],
            "explanationOnTrace": "Subtracts 35 damage."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "energy = energy "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " 50"
              }
            ],
            "explanationOnTrace": "Adds 50 charge."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(energy)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints final total: 115."
          }
        ],
        "correctSlotMap": {
          "slot_1": "-",
          "slot_2": "+"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "-"
            },
            "chips": [
              {
                "id": "+",
                "label": "+",
                "beginnerSubLabel": "add 50"
              },
              {
                "id": "-",
                "label": "-",
                "beginnerSubLabel": "subtract"
              },
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "multiply"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "-",
                "label": "-",
                "beginnerSubLabel": "subtract hit"
              },
              {
                "id": "+",
                "label": "+",
                "beginnerSubLabel": "add cell"
              },
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "multiply"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "compare"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "-",
                "label": "-",
                "beginnerSubLabel": "subtract"
              },
              {
                "id": "+",
                "label": "+",
                "beginnerSubLabel": "add"
              },
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "multiply"
              },
              {
                "id": "/",
                "label": "/",
                "beginnerSubLabel": "divide"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "syntax error"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "boolean check"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Python runs line by line—first subtracting 35 from 100 (leaving 65), then adding 50 (giving 115).",
        "xpReward": 100,
        "chipOptions": [
          {
            "id": "-",
            "label": "-",
            "beginnerSubLabel": "subtract hit"
          },
          {
            "id": "+",
            "label": "+",
            "beginnerSubLabel": "add cell"
          },
          {
            "id": "*",
            "label": "*",
            "beginnerSubLabel": "multiply"
          },
          {
            "id": "==",
            "label": "==",
            "beginnerSubLabel": "compare"
          }
        ]
      }
    ]
  },
  {
    "levelId": 2,
    "levelNumberLabel": "02",
    "title": "Conditionals & Booleans",
    "subtitle": "Equality & comparison gates",
    "csMilestoneSummary": "Master equality checking, branching logic with if/elif/else, and boolean operators.",
    "isFreeTier": true,
    "puzzles": [
      {
        "id": "py-l2-s0",
        "levelId": 2,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 02 • STAGE 01",
        "title": "Vault Key Check",
        "promptInstruction": "Help Koda check if entered_pin matches secret_pin (7749) so the vault door knows to open.",
        "beginnerPlainEnglishBridge": "Single = puts a value in a box, while double == asks a True/False question: \"Are these two equal?\"",
        "csConceptTag": "Checking Equality (==)",
        "csPedagogyNote": "In Plain English: Single = puts a value in a box, while double == asks a True/False question: \"Are these two equal?\"",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Vault Gate",
          "primaryValue": "LOCKED",
          "secondaryLabel": "PIN Status",
          "secondaryValue": "Awaiting input...",
          "statusBadge": "ARMED"
        },
        "widgetSuccessState": {
          "primaryValue": "UNLOCKED",
          "secondaryValue": "PIN accepted",
          "statusBadge": "OPEN",
          "consoleOutput": "True"
        },
        "widgetDefaultFailState": {
          "primaryValue": "DENIED",
          "secondaryValue": "Assignment error",
          "statusBadge": "LOCKED",
          "consoleOutput": "SyntaxError: invalid syntax",
          "consequenceReason": "Used single = assignment instead of double == equality check"
        },
        "memoryWatch": [
          {
            "name": "is_unlocked",
            "initialValue": "False",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "secret_pin = 7749",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Stores vault passcode."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "entered_pin = 7749",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "User typed passcode."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "is_unlocked = entered_pin "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " secret_pin"
              }
            ],
            "explanationOnTrace": "Checks equality and stores boolean."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(is_unlocked)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Outputs True."
          }
        ],
        "correctSlotMap": {
          "slot_1": "=="
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "check if equal"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "save value"
              },
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "not equal"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "check if equal"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "save value"
              },
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "not equal"
              },
              {
                "id": "<",
                "label": "<",
                "beginnerSubLabel": "less than"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "equality test"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "assignment error"
              },
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "inequality test"
              },
              {
                "id": "is",
                "label": "is",
                "beginnerSubLabel": "identity check"
              },
              {
                "id": ">=",
                "label": ">=",
                "beginnerSubLabel": "greater or equal"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Single = puts a value in a box, while double == asks a True/False question: \"Are these two equal?\"",
        "xpReward": 20,
        "chipOptions": [
          {
            "id": "==",
            "label": "==",
            "beginnerSubLabel": "check if equal"
          },
          {
            "id": "=",
            "label": "=",
            "beginnerSubLabel": "save value"
          },
          {
            "id": "!=",
            "label": "!=",
            "beginnerSubLabel": "not equal"
          },
          {
            "id": "<",
            "label": "<",
            "beginnerSubLabel": "less than"
          }
        ]
      },
      {
        "id": "py-l2-s1",
        "levelId": 2,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 02 • STAGE 02",
        "title": "Rogue Signal Filter",
        "promptInstruction": "Help Koda trigger an alert whenever incoming_tag is NOT equal to \"FRIENDLY\".",
        "beginnerPlainEnglishBridge": "!= means \"is not equal to\". Since \"UNKNOWN\" is different from \"FRIENDLY\", alert becomes True.",
        "csConceptTag": "Checking Not Equal (!=)",
        "csPedagogyNote": "In Plain English: != means \"is not equal to\". Since \"UNKNOWN\" is different from \"FRIENDLY\", alert becomes True.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "IFF Scanner",
          "primaryValue": "IDLE",
          "secondaryLabel": "Threat Radar",
          "secondaryValue": "Scanning sky...",
          "statusBadge": "CLEAR"
        },
        "widgetSuccessState": {
          "primaryValue": "HOSTILE",
          "secondaryValue": "Rogue beacon flagged",
          "statusBadge": "ALERT",
          "consoleOutput": "True"
        },
        "widgetDefaultFailState": {
          "primaryValue": "INTRUSION",
          "secondaryValue": "Threat missed",
          "statusBadge": "BLIND",
          "consoleOutput": "False",
          "consequenceReason": "Failed to detect non-friendly signal"
        },
        "memoryWatch": [
          {
            "name": "alert",
            "initialValue": "False",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "incoming_tag = \"UNKNOWN\"",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Unverified transponder signal."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "alert = incoming_tag "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " \"FRIENDLY\""
              }
            ],
            "explanationOnTrace": "Tests if signal is not equal to friendly."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(alert)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints True."
          }
        ],
        "correctSlotMap": {
          "slot_1": "!="
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "not equal"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "is equal"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "assign"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "not equal"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "is equal"
              },
              {
                "id": "<>",
                "label": "<>",
                "beginnerSubLabel": "invalid"
              },
              {
                "id": "not",
                "label": "not",
                "beginnerSubLabel": "wrong spot"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "!=",
                "label": "!=",
                "beginnerSubLabel": "not equal"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "equal"
              },
              {
                "id": "!==",
                "label": "!==",
                "beginnerSubLabel": "JS operator"
              },
              {
                "id": "<>",
                "label": "<>",
                "beginnerSubLabel": "old Python 2"
              },
              {
                "id": "not",
                "label": "not",
                "beginnerSubLabel": "unary keyword"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: != means \"is not equal to\". Since \"UNKNOWN\" is different from \"FRIENDLY\", alert becomes True.",
        "xpReward": 20,
        "chipOptions": [
          {
            "id": "!=",
            "label": "!=",
            "beginnerSubLabel": "not equal"
          },
          {
            "id": "==",
            "label": "==",
            "beginnerSubLabel": "is equal"
          },
          {
            "id": "<>",
            "label": "<>",
            "beginnerSubLabel": "invalid"
          },
          {
            "id": "not",
            "label": "not",
            "beginnerSubLabel": "wrong spot"
          }
        ]
      },
      {
        "id": "py-l2-s2",
        "levelId": 2,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 02 • STAGE 03",
        "title": "Auto-Medkit Trigger",
        "promptInstruction": "Help Koda use a medkit if hp is below 30; otherwise hold position.",
        "beginnerPlainEnglishBridge": "if runs the first block when hp < 30 is True, and else handles everything when it is False.",
        "csConceptTag": "Making Choices (if / else)",
        "csPedagogyNote": "In Plain English: if runs the first block when hp < 30 is True, and else handles everything when it is False.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Medical Suit",
          "primaryValue": "18 HP",
          "secondaryLabel": "Medkit Unit",
          "secondaryValue": "Standby",
          "statusBadge": "CRITICAL"
        },
        "widgetSuccessState": {
          "primaryValue": "18 HP",
          "secondaryValue": "Medkit injected",
          "statusBadge": "DEPLOYED",
          "consoleOutput": "DEPLOY MEDKIT"
        },
        "widgetDefaultFailState": {
          "primaryValue": "0 HP",
          "secondaryValue": "No treatment",
          "statusBadge": "FLATLINE",
          "consoleOutput": "HOLD POSITION",
          "consequenceReason": "Condition failed to trigger emergency medkit"
        },
        "memoryWatch": [
          {
            "name": "hp",
            "initialValue": "18",
            "correctFinalValue": "18",
            "wrongFinalValue": "18",
            "typeLabel": "int"
          },
          {
            "name": "medkit",
            "initialValue": "READY",
            "correctFinalValue": "DEPLOYED",
            "wrongFinalValue": "READY",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "hp = 18",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Player health is critical."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " hp < 30:"
              }
            ],
            "explanationOnTrace": "if condition evaluates to True."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"DEPLOY MEDKIT\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Executes medkit branch."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ":"
              }
            ],
            "explanationOnTrace": "Fallback else branch."
          },
          {
            "lineNumber": 5,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"HOLD POSITION\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Skipped because if passed."
          }
        ],
        "correctSlotMap": {
          "slot_1": "if",
          "slot_2": "else"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "else"
            },
            "chips": [
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "check condition"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "repeat loop"
              },
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "scan list"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "check condition"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "otherwise"
              },
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "extra check"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "repeat loop"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "primary branch"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "fallback branch"
              },
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "needs condition"
              },
              {
                "id": "otherwise",
                "label": "otherwise",
                "beginnerSubLabel": "not Python"
              },
              {
                "id": "when",
                "label": "when",
                "beginnerSubLabel": "not Python"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "loop"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: if runs the first block when hp < 30 is True, and else handles everything when it is False.",
        "xpReward": 25,
        "chipOptions": [
          {
            "id": "if",
            "label": "if",
            "beginnerSubLabel": "check condition"
          },
          {
            "id": "else",
            "label": "else",
            "beginnerSubLabel": "otherwise"
          },
          {
            "id": "elif",
            "label": "elif",
            "beginnerSubLabel": "extra check"
          },
          {
            "id": "while",
            "label": "while",
            "beginnerSubLabel": "repeat loop"
          }
        ]
      },
      {
        "id": "py-l2-s3",
        "levelId": 2,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 02 • STAGE 04",
        "title": "Dual-Key Override",
        "promptInstruction": "Help Koda make sure BOTH has_keycard is True AND clearance is 4 or higher before lowering the barrier.",
        "beginnerPlainEnglishBridge": "Python uses the plain English word and when both rules must pass at the exact same time.",
        "csConceptTag": "Combining Checks (and / or)",
        "csPedagogyNote": "In Plain English: Python uses the plain English word and when both rules must pass at the exact same time.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Security Gate",
          "primaryValue": "BLOCKED",
          "secondaryLabel": "Clearance Level",
          "secondaryValue": "Level 5",
          "statusBadge": "CLOSED"
        },
        "widgetSuccessState": {
          "primaryValue": "LOWERED",
          "secondaryValue": "Both checks passed",
          "statusBadge": "OPEN",
          "consoleOutput": "BARRIER DOWN"
        },
        "widgetDefaultFailState": {
          "primaryValue": "RESTRICTED",
          "secondaryValue": "Access denied",
          "statusBadge": "LOCKDOWN",
          "consoleOutput": "ALARM: Unauthorized attempt",
          "consequenceReason": "Wrong boolean operator failed dual-key validation"
        },
        "memoryWatch": [
          {
            "name": "barrier",
            "initialValue": "ACTIVE",
            "correctFinalValue": "DOWN",
            "wrongFinalValue": "ACTIVE",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "has_keycard = True",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Player has valid keycard."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "clearance = 5",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Clearance meets threshold."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "if has_keycard "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " clearance >= 4:"
              }
            ],
            "explanationOnTrace": "Requires both expressions to be True."
          },
          {
            "lineNumber": 4,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"BARRIER DOWN\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Lowers the barrier."
          }
        ],
        "correctSlotMap": {
          "slot_1": "and"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "and",
                "label": "and",
                "beginnerSubLabel": "both must be True"
              },
              {
                "id": "or",
                "label": "or",
                "beginnerSubLabel": "either can be True"
              },
              {
                "id": "not",
                "label": "not",
                "beginnerSubLabel": "flip True/False"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "and",
                "label": "and",
                "beginnerSubLabel": "both required"
              },
              {
                "id": "or",
                "label": "or",
                "beginnerSubLabel": "either allowed"
              },
              {
                "id": "not",
                "label": "not",
                "beginnerSubLabel": "flip value"
              },
              {
                "id": "&",
                "label": "&",
                "beginnerSubLabel": "bitwise"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "and",
                "label": "and",
                "beginnerSubLabel": "logical AND"
              },
              {
                "id": "or",
                "label": "or",
                "beginnerSubLabel": "logical OR"
              },
              {
                "id": "&&",
                "label": "&&",
                "beginnerSubLabel": "JS/C syntax"
              },
              {
                "id": "&",
                "label": "&",
                "beginnerSubLabel": "bitwise AND"
              },
              {
                "id": "not",
                "label": "not",
                "beginnerSubLabel": "negation"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Python uses the plain English word and when both rules must pass at the exact same time.",
        "xpReward": 25,
        "chipOptions": [
          {
            "id": "and",
            "label": "and",
            "beginnerSubLabel": "both required"
          },
          {
            "id": "or",
            "label": "or",
            "beginnerSubLabel": "either allowed"
          },
          {
            "id": "not",
            "label": "not",
            "beginnerSubLabel": "flip value"
          },
          {
            "id": "&",
            "label": "&",
            "beginnerSubLabel": "bitwise"
          }
        ]
      },
      {
        "id": "py-l2-s4",
        "levelId": 2,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 02 • STAGE 05",
        "title": "Laser Grid Firewall",
        "promptInstruction": "Help Koda check if reactor heat (85) is at least 80 using elif so max cooling kicks in.",
        "beginnerPlainEnglishBridge": "elif is short for \"else if\" — it lets you test a backup condition when the first if was False.",
        "csConceptTag": "Multiple Checks (if / elif / else)",
        "csPedagogyNote": "In Plain English: elif is short for \"else if\" — it lets you test a backup condition when the first if was False.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Cooling Array",
          "primaryValue": "85 C",
          "secondaryLabel": "Chamber Pump",
          "secondaryValue": "Idle",
          "statusBadge": "HOT"
        },
        "widgetSuccessState": {
          "primaryValue": "85 C",
          "secondaryValue": "Cryo-valves active",
          "statusBadge": "MAX COOL",
          "consoleOutput": "MAX COOLING"
        },
        "widgetDefaultFailState": {
          "primaryValue": "110 C",
          "secondaryValue": "Coolant failure",
          "statusBadge": "OVERHEAT",
          "consoleOutput": "NOMINAL",
          "consequenceReason": "Wrong branch ran default instead of max cooling"
        },
        "memoryWatch": [
          {
            "name": "heat",
            "initialValue": "85",
            "correctFinalValue": "85",
            "wrongFinalValue": "85",
            "typeLabel": "int"
          },
          {
            "name": "cooling",
            "initialValue": "IDLE",
            "correctFinalValue": "MAX",
            "wrongFinalValue": "IDLE",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "heat = 85",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Heat temperature is 85."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "if heat >= 100:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "85 >= 100 is False, skipping scram."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"SCRAM REACTOR\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Skipped."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " heat >= 80:"
              }
            ],
            "explanationOnTrace": "elif condition evaluates to True!"
          },
          {
            "lineNumber": 5,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"MAX COOLING\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Executes max cooling branch."
          },
          {
            "lineNumber": 6,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ":"
              }
            ],
            "explanationOnTrace": "Final fallback else."
          },
          {
            "lineNumber": 7,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"NOMINAL\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Skipped."
          }
        ],
        "correctSlotMap": {
          "slot_1": "elif",
          "slot_2": "else"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "else"
            },
            "chips": [
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "else if check"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "no condition"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "loop"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "next check"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "final fallback"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "starts fresh"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "error catch"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "chained condition"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "default branch"
              },
              {
                "id": "elseif",
                "label": "elseif",
                "beginnerSubLabel": "PHP/JS syntax"
              },
              {
                "id": "else if",
                "label": "else if",
                "beginnerSubLabel": "C/JS syntax"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "separate block"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "try/except"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: elif is short for \"else if\" — it lets you test a backup condition when the first if was False.",
        "xpReward": 100,
        "chipOptions": [
          {
            "id": "elif",
            "label": "elif",
            "beginnerSubLabel": "next check"
          },
          {
            "id": "else",
            "label": "else",
            "beginnerSubLabel": "final fallback"
          },
          {
            "id": "if",
            "label": "if",
            "beginnerSubLabel": "starts fresh"
          },
          {
            "id": "except",
            "label": "except",
            "beginnerSubLabel": "error catch"
          }
        ]
      }
    ]
  },
  {
    "levelId": 3,
    "levelNumberLabel": "03",
    "title": "Loops & Iteration",
    "subtitle": "Iteration & running totals",
    "csMilestoneSummary": "Master while loops, for-in iterators, range counting, and loop accumulators.",
    "isFreeTier": true,
    "puzzles": [
      {
        "id": "py-l3-s0",
        "levelId": 3,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 03 • STAGE 01",
        "title": "Brute-Force Pin Cracker",
        "promptInstruction": "Help Koda keep adding 1 to attempt while attempt is less than 3 to spin the lock tumblers.",
        "beginnerPlainEnglishBridge": "A while loop keeps repeating its indented lines until attempt < 3 finally becomes False.",
        "csConceptTag": "Repeating With while",
        "csPedagogyNote": "In Plain English: A while loop keeps repeating its indented lines until attempt < 3 finally becomes False.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Tumbler Decoder",
          "primaryValue": "0/3 PINS",
          "secondaryLabel": "Decoder Loop",
          "secondaryValue": "Awaiting start...",
          "statusBadge": "STANDBY"
        },
        "widgetSuccessState": {
          "primaryValue": "3/3 PINS",
          "secondaryValue": "Tumblers aligned",
          "statusBadge": "CRACKED",
          "consoleOutput": "TUMBLERS ALIGNED"
        },
        "widgetDefaultFailState": {
          "primaryValue": "HALTED",
          "secondaryValue": "Infinite loop or bug",
          "statusBadge": "JAMMED",
          "consoleOutput": "TimeoutError: execution stalled",
          "consequenceReason": "Loop counter did not advance correctly"
        },
        "memoryWatch": [
          {
            "name": "attempt",
            "initialValue": "0",
            "correctFinalValue": "3",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "attempt = 0",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Counter starts at 0."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " attempt < 3:"
              }
            ],
            "explanationOnTrace": "Loops while attempt is under 3."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "attempt "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " 1"
              }
            ],
            "explanationOnTrace": "Increments counter each cycle."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"TUMBLERS ALIGNED\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Executes after loop ends."
          }
        ],
        "correctSlotMap": {
          "slot_1": "while",
          "slot_2": "+="
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "+="
            },
            "chips": [
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "repeat while True"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "runs once"
              },
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "list loop"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "repeat loop"
              },
              {
                "id": "+=",
                "label": "+=",
                "beginnerSubLabel": "add 1 each turn"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "single check"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "compare"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "condition loop"
              },
              {
                "id": "+=",
                "label": "+=",
                "beginnerSubLabel": "add and save"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "overwrite with 1"
              },
              {
                "id": "=+",
                "label": "=+",
                "beginnerSubLabel": "unary plus bug"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "runs once"
              },
              {
                "id": "until",
                "label": "until",
                "beginnerSubLabel": "not Python"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: A while loop keeps repeating its indented lines until attempt < 3 finally becomes False.",
        "xpReward": 25,
        "chipOptions": [
          {
            "id": "while",
            "label": "while",
            "beginnerSubLabel": "repeat loop"
          },
          {
            "id": "+=",
            "label": "+=",
            "beginnerSubLabel": "add 1 each turn"
          },
          {
            "id": "if",
            "label": "if",
            "beginnerSubLabel": "single check"
          },
          {
            "id": "==",
            "label": "==",
            "beginnerSubLabel": "compare"
          }
        ]
      },
      {
        "id": "py-l3-s1",
        "levelId": 3,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 03 • STAGE 02",
        "title": "Squad Roster Scan",
        "promptInstruction": "Help Koda step through every unit in the squad list and ping their radio.",
        "beginnerPlainEnglishBridge": "for unit in squad: picks up one name at a time from the list and runs the print line for each.",
        "csConceptTag": "Looping Over Lists (for)",
        "csPedagogyNote": "In Plain English: for unit in squad: picks up one name at a time from the list and runs the print line for each.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Radio Array",
          "primaryValue": "0/3 PINGS",
          "secondaryLabel": "Roster Scanner",
          "secondaryValue": "Roster ready",
          "statusBadge": "WAITING"
        },
        "widgetSuccessState": {
          "primaryValue": "3/3 PINGS",
          "secondaryValue": "All units connected",
          "statusBadge": "ONLINE",
          "consoleOutput": "PING: Viper | PING: Ghost | PING: Nova"
        },
        "widgetDefaultFailState": {
          "primaryValue": "COMMS_OFFLINE",
          "secondaryValue": "Iteration error",
          "statusBadge": "DROPPED",
          "consoleOutput": "TypeError: 'list' object cannot be interpreted",
          "consequenceReason": "Wrong keyword prevented scanning through squad"
        },
        "memoryWatch": [
          {
            "name": "pinged",
            "initialValue": "0",
            "correctFinalValue": "3",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "squad = [\"Viper\", \"Ghost\", \"Nova\"]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "List of operative callsigns."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " unit "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " squad:"
              }
            ],
            "explanationOnTrace": "Loops through each operative."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"PING:\", unit)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Transmits ping to unit."
          }
        ],
        "correctSlotMap": {
          "slot_1": "for",
          "slot_2": "in"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "in"
            },
            "chips": [
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "each item"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "condition"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "single check"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "each item"
              },
              {
                "id": "in",
                "label": "in",
                "beginnerSubLabel": "inside list"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "condition"
              },
              {
                "id": "from",
                "label": "from",
                "beginnerSubLabel": "import"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "iterate sequence"
              },
              {
                "id": "in",
                "label": "in",
                "beginnerSubLabel": "membership keyword"
              },
              {
                "id": "of",
                "label": "of",
                "beginnerSubLabel": "JS syntax"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "condition loop"
              },
              {
                "id": "each",
                "label": "each",
                "beginnerSubLabel": "not Python"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: for unit in squad: picks up one name at a time from the list and runs the print line for each.",
        "xpReward": 25,
        "chipOptions": [
          {
            "id": "for",
            "label": "for",
            "beginnerSubLabel": "each item"
          },
          {
            "id": "in",
            "label": "in",
            "beginnerSubLabel": "inside list"
          },
          {
            "id": "while",
            "label": "while",
            "beginnerSubLabel": "condition"
          },
          {
            "id": "from",
            "label": "from",
            "beginnerSubLabel": "import"
          }
        ]
      },
      {
        "id": "py-l3-s2",
        "levelId": 3,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 03 • STAGE 03",
        "title": "Radar Sweep Waves",
        "promptInstruction": "Help Koda sweep radar sectors 1 through 4 using Python's range(1, 5) counter.",
        "beginnerPlainEnglishBridge": "range(1, 5) counts 1, 2, 3, 4 — always stopping right before the second number.",
        "csConceptTag": "Counting With range()",
        "csPedagogyNote": "In Plain English: range(1, 5) counts 1, 2, 3, 4 — always stopping right before the second number.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Sector Radar",
          "primaryValue": "0 SWEEPS",
          "secondaryLabel": "Range Counter",
          "secondaryValue": "1..5",
          "statusBadge": "READY"
        },
        "widgetSuccessState": {
          "primaryValue": "4 SWEEPS",
          "secondaryValue": "Sectors cleared",
          "statusBadge": "CLEAR",
          "consoleOutput": "4"
        },
        "widgetDefaultFailState": {
          "primaryValue": "0 SWEEPS",
          "secondaryValue": "Invalid generator",
          "statusBadge": "BLIND",
          "consoleOutput": "TypeError: 'int' object is not callable",
          "consequenceReason": "Wrong sequence generator used"
        },
        "memoryWatch": [
          {
            "name": "sweeps",
            "initialValue": "0",
            "correctFinalValue": "4",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "sweeps = 0",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Counter starts at 0."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "for sector in "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(1, 5):"
              }
            ],
            "explanationOnTrace": "Generates numbers 1, 2, 3, 4."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "sweeps += 1",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Increments total sweeps."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(sweeps)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints total 4."
          }
        ],
        "correctSlotMap": {
          "slot_1": "range"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "number sequence"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "count items"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "output"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "number sequence"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "count items"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "make list"
              },
              {
                "id": "loop",
                "label": "loop",
                "beginnerSubLabel": "invalid"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "number generator"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "sequence length"
              },
              {
                "id": "slice",
                "label": "slice",
                "beginnerSubLabel": "slice object"
              },
              {
                "id": "count",
                "label": "count",
                "beginnerSubLabel": "method"
              },
              {
                "id": "xrange",
                "label": "xrange",
                "beginnerSubLabel": "Python 2"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: range(1, 5) counts 1, 2, 3, 4 — always stopping right before the second number.",
        "xpReward": 30,
        "chipOptions": [
          {
            "id": "range",
            "label": "range",
            "beginnerSubLabel": "number sequence"
          },
          {
            "id": "len",
            "label": "len",
            "beginnerSubLabel": "count items"
          },
          {
            "id": "list",
            "label": "list",
            "beginnerSubLabel": "make list"
          },
          {
            "id": "loop",
            "label": "loop",
            "beginnerSubLabel": "invalid"
          }
        ]
      },
      {
        "id": "py-l3-s3",
        "levelId": 3,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 03 • STAGE 04",
        "title": "Combo Score Accumulator",
        "promptInstruction": "Help Koda add each hit's points (pts) into the running combo_xp total.",
        "beginnerPlainEnglishBridge": "combo_xp += pts takes your current score and adds each new hit onto it.",
        "csConceptTag": "Adding Up a Total (+=)",
        "csPedagogyNote": "In Plain English: combo_xp += pts takes your current score and adds each new hit onto it.",
        "widgetType": "xp-streak",
        "widgetInitialState": {
          "primaryLabel": "Combo Bank",
          "primaryValue": "0 XP",
          "secondaryLabel": "Hits Stream",
          "secondaryValue": "[10, 25, 40]",
          "statusBadge": "ACCUMULATING"
        },
        "widgetSuccessState": {
          "primaryValue": "75 XP",
          "secondaryValue": "Combo banked",
          "statusBadge": "MAX COMBO",
          "consoleOutput": "75"
        },
        "widgetDefaultFailState": {
          "primaryValue": "0 XP",
          "secondaryValue": "Total overwritten",
          "statusBadge": "RESET",
          "consoleOutput": "40",
          "consequenceReason": "Used single = assignment which lost previous points"
        },
        "memoryWatch": [
          {
            "name": "combo_xp",
            "initialValue": "0",
            "correctFinalValue": "75",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "hits = [10, 25, 40]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Points for three consecutive hits."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "combo_xp = 0",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Accumulator starts at 0."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "for pts in hits:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Steps through 10, 25, 40."
          },
          {
            "lineNumber": 4,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "combo_xp "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              }
            ],
            "explanationOnTrace": "Adds points to running total."
          },
          {
            "lineNumber": 5,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(combo_xp)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Outputs final combo: 75."
          }
        ],
        "correctSlotMap": {
          "slot_1": "+=",
          "slot_2": "pts"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "+="
            },
            "chips": [
              {
                "id": "pts",
                "label": "pts",
                "beginnerSubLabel": "current hit"
              },
              {
                "id": "hits",
                "label": "hits",
                "beginnerSubLabel": "entire list"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "zero"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "+=",
                "label": "+=",
                "beginnerSubLabel": "add to total"
              },
              {
                "id": "pts",
                "label": "pts",
                "beginnerSubLabel": "current hit"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "replaces total"
              },
              {
                "id": "hits",
                "label": "hits",
                "beginnerSubLabel": "entire list"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "+=",
                "label": "+=",
                "beginnerSubLabel": "add and update"
              },
              {
                "id": "pts",
                "label": "pts",
                "beginnerSubLabel": "loop item"
              },
              {
                "id": "=",
                "label": "=",
                "beginnerSubLabel": "overwrites total"
              },
              {
                "id": "-=",
                "label": "-=",
                "beginnerSubLabel": "subtracts"
              },
              {
                "id": "hits",
                "label": "hits",
                "beginnerSubLabel": "TypeError: int + list"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "adds 1 only"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: combo_xp += pts takes your current score and adds each new hit onto it.",
        "xpReward": 30,
        "chipOptions": [
          {
            "id": "+=",
            "label": "+=",
            "beginnerSubLabel": "add to total"
          },
          {
            "id": "pts",
            "label": "pts",
            "beginnerSubLabel": "current hit"
          },
          {
            "id": "=",
            "label": "=",
            "beginnerSubLabel": "replaces total"
          },
          {
            "id": "hits",
            "label": "hits",
            "beginnerSubLabel": "entire list"
          }
        ]
      },
      {
        "id": "py-l3-s4",
        "levelId": 3,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 03 • STAGE 05",
        "title": "Detonation Countdown Engine",
        "promptInstruction": "Help Koda stop the countdown loop right away with break when tick reaches 3.",
        "beginnerPlainEnglishBridge": "break acts like an emergency stop button — it jumps straight out of the loop immediately.",
        "csConceptTag": "Stopping a Loop Early (break)",
        "csPedagogyNote": "In Plain English: break acts like an emergency stop button — it jumps straight out of the loop immediately.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Detonator",
          "primaryValue": "ARMED 5s",
          "secondaryLabel": "Ticker",
          "secondaryValue": "Counting down...",
          "statusBadge": "DANGER"
        },
        "widgetSuccessState": {
          "primaryValue": "DISARMED",
          "secondaryValue": "Halted at tick 3",
          "statusBadge": "DEFUSED",
          "consoleOutput": "DEFUSED"
        },
        "widgetDefaultFailState": {
          "primaryValue": "DETONATED",
          "secondaryValue": "Zero reached",
          "statusBadge": "EXPLODED",
          "consoleOutput": "BOOM",
          "consequenceReason": "Loop ran to zero without breaking"
        },
        "memoryWatch": [
          {
            "name": "timer",
            "initialValue": "ARMED",
            "correctFinalValue": "DEFUSED",
            "wrongFinalValue": "DETONATED",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "for tick in [5, 4, 3, 2, 1]:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Ticks countdown numbers."
          },
          {
            "lineNumber": 2,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "if tick == 3:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Checks defusal threshold."
          },
          {
            "lineNumber": 3,
            "indent": 8,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"DEFUSED\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Outputs defused."
          },
          {
            "lineNumber": 4,
            "indent": 8,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              }
            ],
            "explanationOnTrace": "Breaks out of loop immediately."
          }
        ],
        "correctSlotMap": {
          "slot_1": "break"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "stop loop now"
              },
              {
                "id": "pass",
                "label": "pass",
                "beginnerSubLabel": "do nothing"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "output"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "stop loop now"
              },
              {
                "id": "continue",
                "label": "continue",
                "beginnerSubLabel": "skip turn"
              },
              {
                "id": "pass",
                "label": "pass",
                "beginnerSubLabel": "do nothing"
              },
              {
                "id": "stop",
                "label": "stop",
                "beginnerSubLabel": "invalid"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "exit loop immediately"
              },
              {
                "id": "continue",
                "label": "continue",
                "beginnerSubLabel": "jump to next tick"
              },
              {
                "id": "pass",
                "label": "pass",
                "beginnerSubLabel": "no-op placeholder"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "outside function error"
              },
              {
                "id": "exit",
                "label": "exit",
                "beginnerSubLabel": "built-in object"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: break acts like an emergency stop button — it jumps straight out of the loop immediately.",
        "xpReward": 100,
        "chipOptions": [
          {
            "id": "break",
            "label": "break",
            "beginnerSubLabel": "stop loop now"
          },
          {
            "id": "continue",
            "label": "continue",
            "beginnerSubLabel": "skip turn"
          },
          {
            "id": "pass",
            "label": "pass",
            "beginnerSubLabel": "do nothing"
          },
          {
            "id": "stop",
            "label": "stop",
            "beginnerSubLabel": "invalid"
          }
        ]
      }
    ]
  },
  {
    "levelId": 4,
    "levelNumberLabel": "04",
    "title": "Collections & Intel",
    "subtitle": "Lists, indexing & methods",
    "csMilestoneSummary": "Master list indexing, append methods, set deduplication, and dictionary lookups.",
    "isFreeTier": true,
    "puzzles": [
      {
        "id": "py-l4-s0",
        "levelId": 4,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 04 • STAGE 01",
        "title": "Inventory Hotbar",
        "promptInstruction": "Help Koda grab the first weapon (\"blade\") from slot 0 of the hotbar list.",
        "beginnerPlainEnglishBridge": "Python starts counting list positions at 0, so hotbar[0] grabs the very first item.",
        "csConceptTag": "Picking Items From a List",
        "csPedagogyNote": "In Plain English: Python starts counting list positions at 0, so hotbar[0] grabs the very first item.",
        "widgetType": "inventory-hotbar",
        "widgetInitialState": {
          "primaryLabel": "Equipped Slot",
          "primaryValue": "NONE",
          "secondaryLabel": "Hotbar Items",
          "secondaryValue": "3 items ready",
          "statusBadge": "EMPTY"
        },
        "widgetSuccessState": {
          "primaryValue": "blade",
          "secondaryValue": "Weapon drawn",
          "statusBadge": "EQUIPPED",
          "consoleOutput": "blade"
        },
        "widgetDefaultFailState": {
          "primaryValue": "medkit",
          "secondaryValue": "Wrong slot selected",
          "statusBadge": "WRONG_ITEM",
          "consoleOutput": "emp",
          "consequenceReason": "Selected the wrong slot index"
        },
        "memoryWatch": [
          {
            "name": "equipped",
            "initialValue": "NONE",
            "correctFinalValue": "\"blade\"",
            "wrongFinalValue": "NONE",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "hotbar = [\"blade\", \"emp\", \"medkit\"]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "List of hotbar weapons."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "equipped = hotbar["
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "]"
              }
            ],
            "explanationOnTrace": "Indexes first element at 0."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(equipped)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints blade."
          }
        ],
        "correctSlotMap": {
          "slot_1": "0"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "first slot"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "second slot"
              },
              {
                "id": "2",
                "label": "2",
                "beginnerSubLabel": "third slot"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "first slot"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "second slot"
              },
              {
                "id": "-1",
                "label": "-1",
                "beginnerSubLabel": "last slot"
              },
              {
                "id": "blade",
                "label": "blade",
                "beginnerSubLabel": "TypeError"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "zero-based first index"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "second item \"emp\""
              },
              {
                "id": "-1",
                "label": "-1",
                "beginnerSubLabel": "last item \"medkit\""
              },
              {
                "id": "3",
                "label": "3",
                "beginnerSubLabel": "IndexError"
              },
              {
                "id": "\"blade\"",
                "label": "\"blade\"",
                "beginnerSubLabel": "TypeError"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Python starts counting list positions at 0, so hotbar[0] grabs the very first item.",
        "xpReward": 30,
        "chipOptions": [
          {
            "id": "0",
            "label": "0",
            "beginnerSubLabel": "first slot"
          },
          {
            "id": "1",
            "label": "1",
            "beginnerSubLabel": "second slot"
          },
          {
            "id": "-1",
            "label": "-1",
            "beginnerSubLabel": "last slot"
          },
          {
            "id": "blade",
            "label": "blade",
            "beginnerSubLabel": "TypeError"
          }
        ]
      },
      {
        "id": "py-l4-s1",
        "levelId": 4,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 04 • STAGE 02",
        "title": "Loot Drop Pickup",
        "promptInstruction": "Help Koda add \"plasma_core\" onto the end of the backpack list using .append().",
        "beginnerPlainEnglishBridge": "backpack.append(\"plasma_core\") tacks the new item onto the end of the list, making 3 items total.",
        "csConceptTag": "Adding to a List (.append)",
        "csPedagogyNote": "In Plain English: backpack.append(\"plasma_core\") tacks the new item onto the end of the list, making 3 items total.",
        "widgetType": "inventory-hotbar",
        "widgetInitialState": {
          "primaryLabel": "Backpack Cap",
          "primaryValue": "2 ITEMS",
          "secondaryLabel": "Ground Drop",
          "secondaryValue": "plasma_core",
          "statusBadge": "WAITING"
        },
        "widgetSuccessState": {
          "primaryValue": "3 ITEMS",
          "secondaryValue": "plasma_core stowed",
          "statusBadge": "LOADED",
          "consoleOutput": "3"
        },
        "widgetDefaultFailState": {
          "primaryValue": "2 ITEMS",
          "secondaryValue": "Loot left behind",
          "statusBadge": "MISSED",
          "consoleOutput": "AttributeError: 'list' object has no attribute 'push'",
          "consequenceReason": "Used wrong language method instead of .append()"
        },
        "memoryWatch": [
          {
            "name": "items",
            "initialValue": "2",
            "correctFinalValue": "3",
            "wrongFinalValue": "2",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "backpack = [\"keycard\", \"flare\"]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Initial 2-item inventory."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "backpack."
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(\"plasma_core\")"
              }
            ],
            "explanationOnTrace": "Appends plasma_core."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(backpack))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints new length 3."
          }
        ],
        "correctSlotMap": {
          "slot_1": "append"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "append",
                "label": "append",
                "beginnerSubLabel": "add to end"
              },
              {
                "id": "pop",
                "label": "pop",
                "beginnerSubLabel": "remove item"
              },
              {
                "id": "clear",
                "label": "clear",
                "beginnerSubLabel": "empty list"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "append",
                "label": "append",
                "beginnerSubLabel": "add to end"
              },
              {
                "id": "push",
                "label": "push",
                "beginnerSubLabel": "JS method"
              },
              {
                "id": "add",
                "label": "add",
                "beginnerSubLabel": "set method"
              },
              {
                "id": "insert",
                "label": "insert",
                "beginnerSubLabel": "needs index"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "append",
                "label": "append",
                "beginnerSubLabel": "list add to end"
              },
              {
                "id": "push",
                "label": "push",
                "beginnerSubLabel": "JS array method"
              },
              {
                "id": "add",
                "label": "add",
                "beginnerSubLabel": "set method only"
              },
              {
                "id": "extend",
                "label": "extend",
                "beginnerSubLabel": "expects iterable"
              },
              {
                "id": "insert",
                "label": "insert",
                "beginnerSubLabel": "requires 2 args"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: backpack.append(\"plasma_core\") tacks the new item onto the end of the list, making 3 items total.",
        "xpReward": 30,
        "chipOptions": [
          {
            "id": "append",
            "label": "append",
            "beginnerSubLabel": "add to end"
          },
          {
            "id": "push",
            "label": "push",
            "beginnerSubLabel": "JS method"
          },
          {
            "id": "add",
            "label": "add",
            "beginnerSubLabel": "set method"
          },
          {
            "id": "insert",
            "label": "insert",
            "beginnerSubLabel": "needs index"
          }
        ]
      },
      {
        "id": "py-l4-s2",
        "levelId": 4,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 04 • STAGE 03",
        "title": "Unique Keycards",
        "promptInstruction": "Help Koda remove duplicate badge scans by turning badges into a unique set().",
        "beginnerPlainEnglishBridge": "Turning a list into a set() automatically drops any duplicate copies, leaving only unique items.",
        "csConceptTag": "Removing Duplicates (set)",
        "csPedagogyNote": "In Plain English: Turning a list into a set() automatically drops any duplicate copies, leaving only unique items.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Scanned Badges",
          "primaryValue": "3 SCANS",
          "secondaryLabel": "Deduplicator",
          "secondaryValue": "Filtering duplicates",
          "statusBadge": "DIRTY"
        },
        "widgetSuccessState": {
          "primaryValue": "2 UNIQUE",
          "secondaryValue": "Duplicates removed",
          "statusBadge": "CLEAN",
          "consoleOutput": "2"
        },
        "widgetDefaultFailState": {
          "primaryValue": "3 SCANS",
          "secondaryValue": "Duplicates kept",
          "statusBadge": "DIRTY",
          "consoleOutput": "3",
          "consequenceReason": "Kept list instead of casting to set()"
        },
        "memoryWatch": [
          {
            "name": "unique_count",
            "initialValue": "3",
            "correctFinalValue": "2",
            "wrongFinalValue": "3",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "badges = [\"ALPHA\", \"BETA\", \"ALPHA\"]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "List with ALPHA scanned twice."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "unique_badges = "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(badges)"
              }
            ],
            "explanationOnTrace": "set() constructor removes duplicates."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(unique_badges))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints count: 2."
          }
        ],
        "correctSlotMap": {
          "slot_1": "set"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "unique items only"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "keeps duplicates"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "counts items"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "unique items only"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "keeps duplicates"
              },
              {
                "id": "tuple",
                "label": "tuple",
                "beginnerSubLabel": "keeps duplicates"
              },
              {
                "id": "dict",
                "label": "dict",
                "beginnerSubLabel": "key-value"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "deduplicated collection"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "retains duplicates"
              },
              {
                "id": "tuple",
                "label": "tuple",
                "beginnerSubLabel": "immutable sequence"
              },
              {
                "id": "dict",
                "label": "dict",
                "beginnerSubLabel": "TypeError on strings"
              },
              {
                "id": "unique",
                "label": "unique",
                "beginnerSubLabel": "not built-in"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Turning a list into a set() automatically drops any duplicate copies, leaving only unique items.",
        "xpReward": 35,
        "chipOptions": [
          {
            "id": "set",
            "label": "set",
            "beginnerSubLabel": "unique items only"
          },
          {
            "id": "list",
            "label": "list",
            "beginnerSubLabel": "keeps duplicates"
          },
          {
            "id": "tuple",
            "label": "tuple",
            "beginnerSubLabel": "keeps duplicates"
          },
          {
            "id": "dict",
            "label": "dict",
            "beginnerSubLabel": "key-value"
          }
        ]
      },
      {
        "id": "py-l4-s3",
        "levelId": 4,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 04 • STAGE 04",
        "title": "Agent Dossier Lookup",
        "promptInstruction": "Help Koda look up the \"clearance\" value inside the agent dictionary.",
        "beginnerPlainEnglishBridge": "Dictionaries pair a name (key) with a value. Put the key name in quotes inside brackets to get its value.",
        "csConceptTag": "Reading Dictionary Keys",
        "csPedagogyNote": "In Plain English: Dictionaries pair a name (key) with a value. Put the key name in quotes inside brackets to get its value.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Dossier Clearance",
          "primaryValue": "UNKNOWN",
          "secondaryLabel": "Target Profile",
          "secondaryValue": "{\"codename\": \"NOVA\"}",
          "statusBadge": "READING"
        },
        "widgetSuccessState": {
          "primaryValue": "LEVEL 5",
          "secondaryValue": "Clearance confirmed",
          "statusBadge": "AUTHORIZED",
          "consoleOutput": "5"
        },
        "widgetDefaultFailState": {
          "primaryValue": "KEY_ERROR",
          "secondaryValue": "Missing dictionary key",
          "statusBadge": "CRASH",
          "consoleOutput": "KeyError: 1",
          "consequenceReason": "Indexed by integer instead of dictionary string key"
        },
        "memoryWatch": [
          {
            "name": "clearance",
            "initialValue": "0",
            "correctFinalValue": "5",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "agent = {\"codename\": \"NOVA\", \"clearance\": 5}",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Dictionary storing agent profile."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "level = agent["
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "]"
              }
            ],
            "explanationOnTrace": "Looks up clearance key."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(level)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints 5."
          }
        ],
        "correctSlotMap": {
          "slot_1": "\"clearance\""
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "\"clearance\"",
                "label": "\"clearance\"",
                "beginnerSubLabel": "clearance key"
              },
              {
                "id": "\"codename\"",
                "label": "\"codename\"",
                "beginnerSubLabel": "name key"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "wrong key"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "\"clearance\"",
                "label": "\"clearance\"",
                "beginnerSubLabel": "clearance key"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "KeyError"
              },
              {
                "id": "clearance",
                "label": "clearance",
                "beginnerSubLabel": "missing quotes"
              },
              {
                "id": "\"codename\"",
                "label": "\"codename\"",
                "beginnerSubLabel": "wrong key"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "\"clearance\"",
                "label": "\"clearance\"",
                "beginnerSubLabel": "string key"
              },
              {
                "id": "clearance",
                "label": "clearance",
                "beginnerSubLabel": "NameError"
              },
              {
                "id": "1",
                "label": "1",
                "beginnerSubLabel": "KeyError"
              },
              {
                "id": "\"codename\"",
                "label": "\"codename\"",
                "beginnerSubLabel": "returns \"NOVA\""
              },
              {
                "id": "5",
                "label": "5",
                "beginnerSubLabel": "value, not key"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Dictionaries pair a name (key) with a value. Put the key name in quotes inside brackets to get its value.",
        "xpReward": 35,
        "chipOptions": [
          {
            "id": "\"clearance\"",
            "label": "\"clearance\"",
            "beginnerSubLabel": "clearance key"
          },
          {
            "id": "1",
            "label": "1",
            "beginnerSubLabel": "KeyError"
          },
          {
            "id": "clearance",
            "label": "clearance",
            "beginnerSubLabel": "missing quotes"
          },
          {
            "id": "\"codename\"",
            "label": "\"codename\"",
            "beginnerSubLabel": "wrong key"
          }
        ]
      },
      {
        "id": "py-l4-s4",
        "levelId": 4,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 04 • STAGE 05",
        "title": "Encrypted Dossier Decoder",
        "promptInstruction": "Help Koda safely check for \"backup_port\" using .get() and fall back to 8080 if it is missing.",
        "beginnerPlainEnglishBridge": ".get(\"backup_port\", 8080) checks for the key safely and hands back 8080 instead of crashing if it isn't there.",
        "csConceptTag": "Safe Lookup (.get)",
        "csPedagogyNote": "In Plain English: .get(\"backup_port\", 8080) checks for the key safely and hands back 8080 instead of crashing if it isn't there.",
        "widgetType": "uplink-comms",
        "widgetInitialState": {
          "primaryLabel": "Comms Port",
          "primaryValue": "PORT 443",
          "secondaryLabel": "Fallback Scanner",
          "secondaryValue": "Checking fallback...",
          "statusBadge": "LISTENING"
        },
        "widgetSuccessState": {
          "primaryValue": "PORT 8080",
          "secondaryValue": "Fallback port engaged",
          "statusBadge": "REROUTED",
          "consoleOutput": "8080"
        },
        "widgetDefaultFailState": {
          "primaryValue": "OFFLINE",
          "secondaryValue": "KeyError crash",
          "statusBadge": "ABORTED",
          "consoleOutput": "KeyError: 'backup_port'",
          "consequenceReason": "Direct lookup crashed on missing key instead of safe .get()"
        },
        "memoryWatch": [
          {
            "name": "active_port",
            "initialValue": "443",
            "correctFinalValue": "8080",
            "wrongFinalValue": "443",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "server = {\"host\": \"10.0.0.4\", \"port\": 443}",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Server configuration dictionary."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "port = server."
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(\"backup_port\", "
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ")"
              }
            ],
            "explanationOnTrace": "Safely gets key or default value."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(port)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints fallback port 8080."
          }
        ],
        "correctSlotMap": {
          "slot_1": "get",
          "slot_2": "8080"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "8080"
            },
            "chips": [
              {
                "id": "get",
                "label": "get",
                "beginnerSubLabel": "safe lookup"
              },
              {
                "id": "pop",
                "label": "pop",
                "beginnerSubLabel": "deletes key"
              },
              {
                "id": "clear",
                "label": "clear",
                "beginnerSubLabel": "wipes dict"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "get",
                "label": "get",
                "beginnerSubLabel": "safe lookup"
              },
              {
                "id": "8080",
                "label": "8080",
                "beginnerSubLabel": "fallback port"
              },
              {
                "id": "find",
                "label": "find",
                "beginnerSubLabel": "invalid"
              },
              {
                "id": "443",
                "label": "443",
                "beginnerSubLabel": "wrong port"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "get",
                "label": "get",
                "beginnerSubLabel": "safe default lookup"
              },
              {
                "id": "8080",
                "label": "8080",
                "beginnerSubLabel": "fallback int"
              },
              {
                "id": "fetch",
                "label": "fetch",
                "beginnerSubLabel": "not a dict method"
              },
              {
                "id": "find",
                "label": "find",
                "beginnerSubLabel": "str method only"
              },
              {
                "id": "443",
                "label": "443",
                "beginnerSubLabel": "wrong default"
              },
              {
                "id": "\"8080\"",
                "label": "\"8080\"",
                "beginnerSubLabel": "str instead of int"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: .get(\"backup_port\", 8080) checks for the key safely and hands back 8080 instead of crashing if it isn't there.",
        "xpReward": 100,
        "chipOptions": [
          {
            "id": "get",
            "label": "get",
            "beginnerSubLabel": "safe lookup"
          },
          {
            "id": "8080",
            "label": "8080",
            "beginnerSubLabel": "fallback port"
          },
          {
            "id": "find",
            "label": "find",
            "beginnerSubLabel": "invalid"
          },
          {
            "id": "443",
            "label": "443",
            "beginnerSubLabel": "wrong port"
          }
        ]
      }
    ]
  },
  {
    "levelId": 5,
    "levelNumberLabel": "05",
    "title": "Functions & Error Shields",
    "subtitle": "Functions, returns & program flow",
    "csMilestoneSummary": "Master reusable functions with def, return values, and try/except crash shielding.",
    "isFreeTier": true,
    "puzzles": [
      {
        "id": "py-l5-s0",
        "levelId": 5,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 05 • STAGE 01",
        "title": "Hack Subroutine",
        "promptInstruction": "Help Koda create a reusable function called decrypt_node using def, then run it.",
        "beginnerPlainEnglishBridge": "def saves a block of code under a name so you can run it anytime by typing its name with ().",
        "csConceptTag": "Creating Functions (def)",
        "csPedagogyNote": "In Plain English: def saves a block of code under a name so you can run it anytime by typing its name with ().",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Decrypt Routine",
          "primaryValue": "STANDBY",
          "secondaryLabel": "Target Node",
          "secondaryValue": "Locked node #5",
          "statusBadge": "ENCRYPTED"
        },
        "widgetSuccessState": {
          "primaryValue": "DECRYPTED",
          "secondaryValue": "Node payload unlocked",
          "statusBadge": "UNLOCKED",
          "consoleOutput": "NODE DECRYPTED"
        },
        "widgetDefaultFailState": {
          "primaryValue": "FAILED",
          "secondaryValue": "Syntax error in def",
          "statusBadge": "LOCKED",
          "consoleOutput": "SyntaxError: invalid syntax",
          "consequenceReason": "Function keyword was missing or malformed"
        },
        "memoryWatch": [
          {
            "name": "node_state",
            "initialValue": "ENCRYPTED",
            "correctFinalValue": "DECRYPTED",
            "wrongFinalValue": "ENCRYPTED",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " decrypt_node():"
              }
            ],
            "explanationOnTrace": "Defines reusable function."
          },
          {
            "lineNumber": 2,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"NODE DECRYPTED\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Body of the function."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": "()"
              }
            ],
            "explanationOnTrace": "Calls the defined function."
          }
        ],
        "correctSlotMap": {
          "slot_1": "def",
          "slot_2": "decrypt_node"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "decrypt_node"
            },
            "chips": [
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "define function"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "condition"
              },
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "loop"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "define function"
              },
              {
                "id": "decrypt_node",
                "label": "decrypt_node",
                "beginnerSubLabel": "run function"
              },
              {
                "id": "func",
                "label": "func",
                "beginnerSubLabel": "invalid"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "wrong spot"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "Python function keyword"
              },
              {
                "id": "decrypt_node",
                "label": "decrypt_node",
                "beginnerSubLabel": "function name"
              },
              {
                "id": "function",
                "label": "function",
                "beginnerSubLabel": "JS keyword"
              },
              {
                "id": "func",
                "label": "func",
                "beginnerSubLabel": "Go/Swift keyword"
              },
              {
                "id": "class",
                "label": "class",
                "beginnerSubLabel": "OOP blueprint"
              },
              {
                "id": "run",
                "label": "run",
                "beginnerSubLabel": "undefined name"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: def saves a block of code under a name so you can run it anytime by typing its name with ().",
        "xpReward": 35,
        "chipOptions": [
          {
            "id": "def",
            "label": "def",
            "beginnerSubLabel": "define function"
          },
          {
            "id": "decrypt_node",
            "label": "decrypt_node",
            "beginnerSubLabel": "run function"
          },
          {
            "id": "func",
            "label": "func",
            "beginnerSubLabel": "invalid"
          },
          {
            "id": "print",
            "label": "print",
            "beginnerSubLabel": "wrong spot"
          }
        ]
      },
      {
        "id": "py-l5-s1",
        "levelId": 5,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 05 • STAGE 02",
        "title": "Loot Multiplier Return",
        "promptInstruction": "Help Koda send back base_xp * 2 from calc_reward using return so total receives 100.",
        "beginnerPlainEnglishBridge": "return hands the calculated answer back out of the function so total = calc_reward(50) can save it.",
        "csConceptTag": "Sending Back Results (return)",
        "csPedagogyNote": "In Plain English: return hands the calculated answer back out of the function so total = calc_reward(50) can save it.",
        "widgetType": "xp-streak",
        "widgetInitialState": {
          "primaryLabel": "Reward Bank",
          "primaryValue": "0 XP",
          "secondaryLabel": "Multiplier Formula",
          "secondaryValue": "base_xp * 2",
          "statusBadge": "CALCULATING"
        },
        "widgetSuccessState": {
          "primaryValue": "100 XP",
          "secondaryValue": "Return value captured",
          "statusBadge": "CREDITED",
          "consoleOutput": "100"
        },
        "widgetDefaultFailState": {
          "primaryValue": "None XP",
          "secondaryValue": "Function returned nothing",
          "statusBadge": "EMPTY",
          "consoleOutput": "None",
          "consequenceReason": "Used print instead of return, leaving total as None"
        },
        "memoryWatch": [
          {
            "name": "total",
            "initialValue": "0",
            "correctFinalValue": "100",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "def calc_reward(base_xp):",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Function taking base_xp argument."
          },
          {
            "lineNumber": 2,
            "indent": 4,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " base_xp * 2"
              }
            ],
            "explanationOnTrace": "Returns doubled XP."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "total = calc_reward(50)",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Stores return value 100 in total."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(total)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints 100."
          }
        ],
        "correctSlotMap": {
          "slot_1": "return"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "send result back"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "prints only, gives None"
              },
              {
                "id": "pass",
                "label": "pass",
                "beginnerSubLabel": "does nothing"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "send result back"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "gives None"
              },
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "loop only"
              },
              {
                "id": "yield",
                "label": "yield",
                "beginnerSubLabel": "generator"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "returns value to caller"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "logs None to total"
              },
              {
                "id": "yield",
                "label": "yield",
                "beginnerSubLabel": "returns generator object"
              },
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "SyntaxError outside loop"
              },
              {
                "id": "send",
                "label": "send",
                "beginnerSubLabel": "invalid keyword"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: return hands the calculated answer back out of the function so total = calc_reward(50) can save it.",
        "xpReward": 35,
        "chipOptions": [
          {
            "id": "return",
            "label": "return",
            "beginnerSubLabel": "send result back"
          },
          {
            "id": "print",
            "label": "print",
            "beginnerSubLabel": "gives None"
          },
          {
            "id": "break",
            "label": "break",
            "beginnerSubLabel": "loop only"
          },
          {
            "id": "yield",
            "label": "yield",
            "beginnerSubLabel": "generator"
          }
        ]
      },
      {
        "id": "py-l5-s2",
        "levelId": 5,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 05 • STAGE 03",
        "title": "Radar Telemetry Max",
        "promptInstruction": "Help Koda find the strongest signal in the signals list using Python's built-in max() helper.",
        "beginnerPlainEnglishBridge": "max(signals) scans the whole list for you and picks out the biggest number (88).",
        "csConceptTag": "Finding the Highest Value (max)",
        "csPedagogyNote": "In Plain English: max(signals) scans the whole list for you and picks out the biggest number (88).",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Telemetry Stream",
          "primaryValue": "0 dB",
          "secondaryLabel": "Frequencies",
          "secondaryValue": "[14, 88, 42, 67]",
          "statusBadge": "RECEIVING"
        },
        "widgetSuccessState": {
          "primaryValue": "88 dB",
          "secondaryValue": "Peak frequency acquired",
          "statusBadge": "LOCKED",
          "consoleOutput": "88"
        },
        "widgetDefaultFailState": {
          "primaryValue": "14 dB",
          "secondaryValue": "Lowest frequency selected",
          "statusBadge": "WEAK",
          "consoleOutput": "14",
          "consequenceReason": "Used min instead of max"
        },
        "memoryWatch": [
          {
            "name": "strongest",
            "initialValue": "0",
            "correctFinalValue": "88",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "signals = [14, 88, 42, 67]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Array of incoming signals."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "strongest = "
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(signals)"
              }
            ],
            "explanationOnTrace": "max() finds largest item."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(strongest)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Prints peak 88."
          }
        ],
        "correctSlotMap": {
          "slot_1": "max"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "max",
                "label": "max",
                "beginnerSubLabel": "biggest number"
              },
              {
                "id": "min",
                "label": "min",
                "beginnerSubLabel": "smallest number"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "how many items"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "max",
                "label": "max",
                "beginnerSubLabel": "biggest number"
              },
              {
                "id": "min",
                "label": "min",
                "beginnerSubLabel": "smallest number"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "count items"
              },
              {
                "id": "sum",
                "label": "sum",
                "beginnerSubLabel": "add all"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "max",
                "label": "max",
                "beginnerSubLabel": "largest item -> 88"
              },
              {
                "id": "min",
                "label": "min",
                "beginnerSubLabel": "smallest item -> 14"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "item count -> 4"
              },
              {
                "id": "sum",
                "label": "sum",
                "beginnerSubLabel": "total -> 211"
              },
              {
                "id": "top",
                "label": "top",
                "beginnerSubLabel": "not built-in"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: max(signals) scans the whole list for you and picks out the biggest number (88).",
        "xpReward": 40,
        "chipOptions": [
          {
            "id": "max",
            "label": "max",
            "beginnerSubLabel": "biggest number"
          },
          {
            "id": "min",
            "label": "min",
            "beginnerSubLabel": "smallest number"
          },
          {
            "id": "len",
            "label": "len",
            "beginnerSubLabel": "count items"
          },
          {
            "id": "sum",
            "label": "sum",
            "beginnerSubLabel": "add all"
          }
        ]
      },
      {
        "id": "py-l5-s3",
        "levelId": 5,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 05 • STAGE 04",
        "title": "Uplink Crash Shield",
        "promptInstruction": "Help Koda wrap the risky number conversion in try and catch bad data with except so the uplink never crashes.",
        "beginnerPlainEnglishBridge": "try runs risky code, and if an error happens, except catches it smoothly instead of crashing.",
        "csConceptTag": "Catching Crashes (try / except)",
        "csPedagogyNote": "In Plain English: try runs risky code, and if an error happens, except catches it smoothly instead of crashing.",
        "widgetType": "uplink-comms",
        "widgetInitialState": {
          "primaryLabel": "Comms Guard",
          "primaryValue": "CORRUPT_PKT",
          "secondaryLabel": "Shield Status",
          "secondaryValue": "Awaiting guard...",
          "statusBadge": "VULNERABLE"
        },
        "widgetSuccessState": {
          "primaryValue": "FILTERED",
          "secondaryValue": "Exception handled cleanly",
          "statusBadge": "SHIELDED",
          "consoleOutput": "PACKET DROPPED SAFELY"
        },
        "widgetDefaultFailState": {
          "primaryValue": "FATAL_CRASH",
          "secondaryValue": "Unhandled ValueError",
          "statusBadge": "DEAD",
          "consoleOutput": "ValueError: invalid literal for int() with base 10: 'CORRUPT'",
          "consequenceReason": "Crash took down the entire uplink"
        },
        "memoryWatch": [
          {
            "name": "uplink",
            "initialValue": "UNSTABLE",
            "correctFinalValue": "SHIELDED",
            "wrongFinalValue": "UNSTABLE",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "raw_packet = \"CORRUPT\"",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Malformed string packet."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": ":"
              }
            ],
            "explanationOnTrace": "try starts guarded execution."
          },
          {
            "lineNumber": 3,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "code = int(raw_packet)",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Raises ValueError on non-digit text."
          },
          {
            "lineNumber": 4,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " ValueError:"
              }
            ],
            "explanationOnTrace": "except catches ValueError safely."
          },
          {
            "lineNumber": 5,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"PACKET DROPPED SAFELY\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Handles error without crashing."
          }
        ],
        "correctSlotMap": {
          "slot_1": "try",
          "slot_2": "except"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "try"
            },
            "chips": [
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "catch the crash"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "if no crash"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "condition"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "try",
                "label": "try",
                "beginnerSubLabel": "test risky code"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "catch crash"
              },
              {
                "id": "catch",
                "label": "catch",
                "beginnerSubLabel": "JS keyword"
              },
              {
                "id": "else",
                "label": "else",
                "beginnerSubLabel": "fallback"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "try",
                "label": "try",
                "beginnerSubLabel": "guarded block"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "Python error handler"
              },
              {
                "id": "catch",
                "label": "catch",
                "beginnerSubLabel": "JS/Java syntax"
              },
              {
                "id": "rescue",
                "label": "rescue",
                "beginnerSubLabel": "Ruby syntax"
              },
              {
                "id": "finally",
                "label": "finally",
                "beginnerSubLabel": "runs always, no type"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "syntax error"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: try runs risky code, and if an error happens, except catches it smoothly instead of crashing.",
        "xpReward": 40,
        "chipOptions": [
          {
            "id": "try",
            "label": "try",
            "beginnerSubLabel": "test risky code"
          },
          {
            "id": "except",
            "label": "except",
            "beginnerSubLabel": "catch crash"
          },
          {
            "id": "catch",
            "label": "catch",
            "beginnerSubLabel": "JS keyword"
          },
          {
            "id": "else",
            "label": "else",
            "beginnerSubLabel": "fallback"
          }
        ]
      },
      {
        "id": "py-l5-s4",
        "levelId": 5,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 05 • STAGE 05",
        "title": "Mainframe Core Override",
        "promptInstruction": "Help Koda build verify_core(power) using def, catch division by zero with except, and return 100 // power.",
        "beginnerPlainEnglishBridge": "Combining def, try/except, and return gives you a rock-solid function that safely handles bad inputs.",
        "csConceptTag": "Safe Function + Error Shield",
        "csPedagogyNote": "In Plain English: Combining def, try/except, and return gives you a rock-solid function that safely handles bad inputs.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Mainframe Core",
          "primaryValue": "0 RATIO",
          "secondaryLabel": "Shield Failsafe",
          "secondaryValue": "Awaiting core shield...",
          "statusBadge": "ENGAGING"
        },
        "widgetSuccessState": {
          "primaryValue": "25 RATIO",
          "secondaryValue": "Core fully safeguarded",
          "statusBadge": "OVERRIDDEN",
          "consoleOutput": "25"
        },
        "widgetDefaultFailState": {
          "primaryValue": "ZERO_DIV_CRASH",
          "secondaryValue": "Unhandled division error",
          "statusBadge": "MELTDOWN",
          "consoleOutput": "ZeroDivisionError: integer division or modulo by zero",
          "consequenceReason": "Uncaught ZeroDivisionError crashed mainframe"
        },
        "memoryWatch": [
          {
            "name": "core_ratio",
            "initialValue": "0",
            "correctFinalValue": "25",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " verify_core(power):"
              }
            ],
            "explanationOnTrace": "Defines guarded verification function."
          },
          {
            "lineNumber": 2,
            "indent": 4,
            "segments": [
              {
                "kind": "text",
                "content": "try:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Guarded block."
          },
          {
            "lineNumber": 3,
            "indent": 8,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " 100 // power"
              }
            ],
            "explanationOnTrace": "Returns integer division ratio."
          },
          {
            "lineNumber": 4,
            "indent": 4,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_3",
                "placeholder": "[SLOT_3]"
              },
              {
                "kind": "text",
                "content": " ZeroDivisionError:"
              }
            ],
            "explanationOnTrace": "Catches zero division error."
          },
          {
            "lineNumber": 5,
            "indent": 8,
            "segments": [
              {
                "kind": "text",
                "content": "return 0",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Fallback safe return value."
          },
          {
            "lineNumber": 6,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(verify_core(4))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Calls with 4 -> returns 25."
          }
        ],
        "correctSlotMap": {
          "slot_1": "def",
          "slot_2": "return",
          "slot_3": "except"
        },
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_2"
            ],
            "prefilledSlots": {
              "slot_1": "def",
              "slot_3": "except"
            },
            "chips": [
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "send answer back"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "logs None"
              },
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "loop only"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_2",
              "slot_3"
            ],
            "prefilledSlots": {
              "slot_1": "def"
            },
            "chips": [
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "send answer back"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "catch zero div"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "gives None"
              },
              {
                "id": "catch",
                "label": "catch",
                "beginnerSubLabel": "JS keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2",
              "slot_3"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "define function"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "output ratio"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "catch ZeroDivisionError"
              },
              {
                "id": "func",
                "label": "func",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "returns None"
              },
              {
                "id": "catch",
                "label": "catch",
                "beginnerSubLabel": "JS syntax"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "In Plain English: Combining def, try/except, and return gives you a rock-solid function that safely handles bad inputs.",
        "xpReward": 100,
        "chipOptions": [
          {
            "id": "return",
            "label": "return",
            "beginnerSubLabel": "send answer back"
          },
          {
            "id": "except",
            "label": "except",
            "beginnerSubLabel": "catch zero div"
          },
          {
            "id": "print",
            "label": "print",
            "beginnerSubLabel": "gives None"
          },
          {
            "id": "catch",
            "label": "catch",
            "beginnerSubLabel": "JS keyword"
          }
        ]
      }
    ]
  },
{
    "levelId": 6,
    "levelNumberLabel": "06",
    "title": "Smart Lists & Sets",
    "subtitle": "Fast comprehensions & collections",
    "csMilestoneSummary": "Master list comprehensions, enumerate numbering, zip parallel pairs, match/case routing, and set deduplication.",
    "isFreeTier": false,
    "puzzles": [
      {
        "id": "py-l6-s0",
        "levelId": 6,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 06 • STAGE 01",
        "title": "Fast Loot Filter",
        "promptInstruction": "Help Koda grab only the rare items from the loot bag in one fast line.",
        "beginnerPlainEnglishBridge": "List comprehensions let you filter and transform a list in a single compact line.",
        "csConceptTag": "List Comprehension",
        "csPedagogyNote": "In Plain English: Put [item for item in bag if condition] to extract matching items on the fly.",
        "widgetType": "inventory-hotbar",
        "widgetInitialState": {
          "primaryLabel": "Bag Scan",
          "primaryValue": "5 Items",
          "secondaryLabel": "Filter Rule",
          "secondaryValue": "x == 'RARE'",
          "statusBadge": "SCANNING"
        },
        "widgetSuccessState": {
          "primaryValue": "2 Items",
          "secondaryValue": "['RARE', 'RARE']",
          "statusBadge": "FILTERED",
          "consoleOutput": "['RARE', 'RARE']"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Error",
          "secondaryValue": "Syntax Trap",
          "statusBadge": "GLITCH",
          "consoleOutput": "NameError: variable not defined",
          "consequenceReason": "Make sure you use the same variable x for the output and loop."
        },
        "memoryWatch": [
          {
            "name": "rare_loot",
            "initialValue": "[]",
            "correctFinalValue": "['RARE', 'RARE']",
            "wrongFinalValue": "[]",
            "typeLabel": "list"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "rare_loot = [",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " for ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " in bag if ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_3",
                "placeholder": "[SLOT_3]"
              },
              {
                "kind": "text",
                "content": " == \"RARE\"]",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Extract each item x that equals 'RARE'."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(rare_loot)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Display filtered rare loot list."
          }
        ],
        "correctSlotMap": {
          "slot_1": "x",
          "slot_2": "x",
          "slot_3": "x"
        },
        "chipOptions": [
          {
            "id": "x",
            "label": "x",
            "beginnerSubLabel": "item variable"
          },
          {
            "id": "bag",
            "label": "bag",
            "beginnerSubLabel": "source list"
          },
          {
            "id": "item",
            "label": "item",
            "beginnerSubLabel": "unbound name"
          },
          {
            "id": "\"RARE\"",
            "label": "\"RARE\"",
            "beginnerSubLabel": "target text"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "x",
              "slot_3": "x"
            },
            "chips": [
              {
                "id": "x",
                "label": "x",
                "beginnerSubLabel": "item variable"
              },
              {
                "id": "bag",
                "label": "bag",
                "beginnerSubLabel": "entire list"
              },
              {
                "id": "\"RARE\"",
                "label": "\"RARE\"",
                "beginnerSubLabel": "filter text"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_3"
            ],
            "prefilledSlots": {
              "slot_2": "x"
            },
            "chips": [
              {
                "id": "x",
                "label": "x",
                "beginnerSubLabel": "item variable"
              },
              {
                "id": "bag",
                "label": "bag",
                "beginnerSubLabel": "entire list"
              },
              {
                "id": "item",
                "label": "item",
                "beginnerSubLabel": "unbound name"
              },
              {
                "id": "\"RARE\"",
                "label": "\"RARE\"",
                "beginnerSubLabel": "target text"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2",
              "slot_3"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "x",
                "label": "x",
                "beginnerSubLabel": "loop variable"
              },
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "loop keyword"
              },
              {
                "id": "in",
                "label": "in",
                "beginnerSubLabel": "containment"
              },
              {
                "id": "bag",
                "label": "bag",
                "beginnerSubLabel": "source list"
              },
              {
                "id": "item",
                "label": "item",
                "beginnerSubLabel": "unbound variable"
              },
              {
                "id": "==",
                "label": "==",
                "beginnerSubLabel": "comparator"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of x like a scooper picking items one by one out of the bag.",
        "xpReward": 25
      },
      {
        "id": "py-l6-s1",
        "levelId": 6,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 06 • STAGE 02",
        "title": "Numbered Squad List",
        "promptInstruction": "Help Koda pair every agent with their slot number using enumerate.",
        "beginnerPlainEnglishBridge": "enumerate() gives you both the index position and the item in a loop.",
        "csConceptTag": "enumerate()",
        "csPedagogyNote": "In Plain English: for i, agent in enumerate(squad) tracks 0, 1, 2 automatically.",
        "widgetType": "uplink-comms",
        "widgetInitialState": {
          "primaryLabel": "Squad Size",
          "primaryValue": "2 Operatives",
          "secondaryLabel": "Index Tracker",
          "secondaryValue": "UNSET",
          "statusBadge": "READY"
        },
        "widgetSuccessState": {
          "primaryValue": "2 Operatives",
          "secondaryValue": "Numbered 0..1",
          "statusBadge": "NUMBERED",
          "consoleOutput": "0 'SHADOW'\\n1 'VIPER'"
        },
        "widgetDefaultFailState": {
          "primaryValue": "0",
          "secondaryValue": "Missing Count",
          "statusBadge": "ERROR",
          "consoleOutput": "ValueError: need more values to unpack",
          "consequenceReason": "Use enumerate() to unpack both counter i and the agent."
        },
        "memoryWatch": [
          {
            "name": "i",
            "initialValue": "None",
            "correctFinalValue": "1",
            "wrongFinalValue": "None",
            "typeLabel": "int"
          },
          {
            "name": "agent",
            "initialValue": "None",
            "correctFinalValue": "'VIPER'",
            "wrongFinalValue": "None",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "for i, agent in ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(squad):",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Number each squad member with an automatic index."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "print(i, agent)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Print index and operative callsign."
          }
        ],
        "correctSlotMap": {
          "slot_1": "enumerate"
        },
        "chipOptions": [
          {
            "id": "enumerate",
            "label": "enumerate",
            "beginnerSubLabel": "index pairer"
          },
          {
            "id": "range",
            "label": "range",
            "beginnerSubLabel": "numbers only"
          },
          {
            "id": "list",
            "label": "list",
            "beginnerSubLabel": "type cast"
          },
          {
            "id": "zip",
            "label": "zip",
            "beginnerSubLabel": "two lists"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "enumerate",
                "label": "enumerate",
                "beginnerSubLabel": "pairs index & agent"
              },
              {
                "id": "len",
                "label": "len",
                "beginnerSubLabel": "total count"
              },
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "numbers only"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "enumerate",
                "label": "enumerate",
                "beginnerSubLabel": "index pairer"
              },
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "numbers only"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "type cast"
              },
              {
                "id": "zip",
                "label": "zip",
                "beginnerSubLabel": "two lists"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "enumerate",
                "label": "enumerate",
                "beginnerSubLabel": "index & value iterator"
              },
              {
                "id": "enumerate()",
                "label": "enumerate()",
                "beginnerSubLabel": "syntax trap"
              },
              {
                "id": "range",
                "label": "range",
                "beginnerSubLabel": "counter only"
              },
              {
                "id": "zip",
                "label": "zip",
                "beginnerSubLabel": "two lists pairer"
              },
              {
                "id": "items",
                "label": "items",
                "beginnerSubLabel": "dict method"
              },
              {
                "id": "count",
                "label": "count",
                "beginnerSubLabel": "tally method"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "enumerate acts like a referee handing out numbered jersey badges to each squad member.",
        "xpReward": 25
      },
      {
        "id": "py-l6-s2",
        "levelId": 6,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 06 • STAGE 03",
        "title": "Dual Radar Match",
        "promptInstruction": "Help Koda link each drone to its battery level by zipping the two lists together.",
        "beginnerPlainEnglishBridge": "zip() zips together elements from multiple lists like interlocking zipper teeth.",
        "csConceptTag": "zip() Pairing",
        "csPedagogyNote": "In Plain English: zip(drones, batteries) pairs drone[0] with battery[0], drone[1] with battery[1].",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Drones",
          "primaryValue": "2 Units",
          "secondaryLabel": "Batteries",
          "secondaryValue": "2 Levels",
          "statusBadge": "UNPAIRED"
        },
        "widgetSuccessState": {
          "primaryValue": "DRONE_A",
          "secondaryValue": "95% Power",
          "statusBadge": "PAIRED",
          "consoleOutput": "'DRONE_A' 95\\n'DRONE_B' 40"
        },
        "widgetDefaultFailState": {
          "primaryValue": "None",
          "secondaryValue": "Unpaired",
          "statusBadge": "MISMATCH",
          "consoleOutput": "TypeError: object is not callable",
          "consequenceReason": "Use zip to bundle parallel lists lockstep."
        },
        "memoryWatch": [
          {
            "name": "drone",
            "initialValue": "None",
            "correctFinalValue": "'DRONE_B'",
            "wrongFinalValue": "None",
            "typeLabel": "str"
          },
          {
            "name": "bat",
            "initialValue": "0",
            "correctFinalValue": "40",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "for drone, bat in ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(drones, batteries):",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Step through drones and batteries simultaneously."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "print(drone, bat)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Print each drone callsign and battery capacity."
          }
        ],
        "correctSlotMap": {
          "slot_1": "zip"
        },
        "chipOptions": [
          {
            "id": "zip",
            "label": "zip",
            "beginnerSubLabel": "lockstep pairs"
          },
          {
            "id": "enumerate",
            "label": "enumerate",
            "beginnerSubLabel": "numbered count"
          },
          {
            "id": "join",
            "label": "join",
            "beginnerSubLabel": "string method"
          },
          {
            "id": "merge",
            "label": "merge",
            "beginnerSubLabel": "nonexistent"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "zip",
                "label": "zip",
                "beginnerSubLabel": "pairs two lists"
              },
              {
                "id": "pair",
                "label": "pair",
                "beginnerSubLabel": "invalid function"
              },
              {
                "id": "combine",
                "label": "combine",
                "beginnerSubLabel": "invalid function"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "zip",
                "label": "zip",
                "beginnerSubLabel": "lockstep pairs"
              },
              {
                "id": "enumerate",
                "label": "enumerate",
                "beginnerSubLabel": "numbered count"
              },
              {
                "id": "join",
                "label": "join",
                "beginnerSubLabel": "string method"
              },
              {
                "id": "merge",
                "label": "merge",
                "beginnerSubLabel": "nonexistent"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "zip",
                "label": "zip",
                "beginnerSubLabel": "parallel iterator"
              },
              {
                "id": "zip()",
                "label": "zip()",
                "beginnerSubLabel": "empty call syntax"
              },
              {
                "id": "map",
                "label": "map",
                "beginnerSubLabel": "transform iterator"
              },
              {
                "id": "enumerate",
                "label": "enumerate",
                "beginnerSubLabel": "counter pairer"
              },
              {
                "id": "concat",
                "label": "concat",
                "beginnerSubLabel": "pandas/JS syntax"
              },
              {
                "id": "append",
                "label": "append",
                "beginnerSubLabel": "list mutation"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of zip like a jacket zipper joining two rows of teeth side by side.",
        "xpReward": 30
      },
      {
        "id": "py-l6-s3",
        "levelId": 6,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 06 • STAGE 04",
        "title": "Command Switchboard",
        "promptInstruction": "Help Koda route the \"SCAN\" command cleanly using Python's match switchboard.",
        "beginnerPlainEnglishBridge": "match / case inspects a variable and jumps directly to the matching command pattern.",
        "csConceptTag": "match / case",
        "csPedagogyNote": "In Plain English: match command: checks case 'SCAN': to trigger targeted cyber operations.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Input Command",
          "primaryValue": "\"SCAN\"",
          "secondaryLabel": "Switchboard",
          "secondaryValue": "AWAITING",
          "statusBadge": "IDLE"
        },
        "widgetSuccessState": {
          "primaryValue": "\"SCAN\"",
          "secondaryValue": "Radar Sweep",
          "statusBadge": "DISPATCHED",
          "consoleOutput": "Radar Sweep"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Unknown",
          "secondaryValue": "Unrouted",
          "statusBadge": "FAULT",
          "consoleOutput": "SyntaxError: invalid syntax",
          "consequenceReason": "Use match to inspect the command and case to handle each value."
        },
        "memoryWatch": [
          {
            "name": "command",
            "initialValue": "\"SCAN\"",
            "correctFinalValue": "\"SCAN\"",
            "wrongFinalValue": "\"SCAN\"",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " command:",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Target command variable for pattern matching."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " \"SCAN\":",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Match when command equals 'SCAN'."
          },
          {
            "lineNumber": 3,
            "indent": 2,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Radar Sweep\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Trigger radar sweep subroutine."
          }
        ],
        "correctSlotMap": {
          "slot_1": "match",
          "slot_2": "case"
        },
        "chipOptions": [
          {
            "id": "match",
            "label": "match",
            "beginnerSubLabel": "switch keyword"
          },
          {
            "id": "case",
            "label": "case",
            "beginnerSubLabel": "pattern branch"
          },
          {
            "id": "switch",
            "label": "switch",
            "beginnerSubLabel": "invalid keyword"
          },
          {
            "id": "when",
            "label": "when",
            "beginnerSubLabel": "invalid keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "case"
            },
            "chips": [
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "pattern switch"
              },
              {
                "id": "switch",
                "label": "switch",
                "beginnerSubLabel": "JS/C syntax"
              },
              {
                "id": "if",
                "label": "if",
                "beginnerSubLabel": "conditional"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "switch keyword"
              },
              {
                "id": "case",
                "label": "case",
                "beginnerSubLabel": "pattern branch"
              },
              {
                "id": "switch",
                "label": "switch",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "when",
                "label": "when",
                "beginnerSubLabel": "invalid keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "pattern subject"
              },
              {
                "id": "case",
                "label": "case",
                "beginnerSubLabel": "pattern arm"
              },
              {
                "id": "switch",
                "label": "switch",
                "beginnerSubLabel": "C-style keyword"
              },
              {
                "id": "select",
                "label": "select",
                "beginnerSubLabel": "SQL keyword"
              },
              {
                "id": "default",
                "label": "default",
                "beginnerSubLabel": "unsupported arm"
              },
              {
                "id": "elif",
                "label": "elif",
                "beginnerSubLabel": "improper branch"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of match like a railway junction switch, and case like each destination track.",
        "xpReward": 35
      },
      {
        "id": "py-l6-s4",
        "levelId": 6,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 06 • STAGE 05",
        "title": "Rapid Signal Router",
        "promptInstruction": "Help Koda extract unique signal IDs and route them using match and sets.",
        "beginnerPlainEnglishBridge": "set() vaporizes all duplicate entries, keeping only unique keys.",
        "csConceptTag": "Boss: Sets & Pattern Matching",
        "csPedagogyNote": "In Plain English: set(signals) filters duplicate telemetry pings down to unique signal counts.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Signals In",
          "primaryValue": "5 Raw Packets",
          "secondaryLabel": "Router Core",
          "secondaryValue": "STANDBY",
          "statusBadge": "ACTIVE"
        },
        "widgetSuccessState": {
          "primaryValue": "3 Unique",
          "secondaryValue": "Routed",
          "statusBadge": "OVERRIDE COMPLETE",
          "consoleOutput": "3"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Duplicate Clutter",
          "secondaryValue": "Overload",
          "statusBadge": "OVERLOAD",
          "consoleOutput": "5 (Duplicates remained)",
          "consequenceReason": "Use set() to eliminate duplicate incoming signal IDs."
        },
        "memoryWatch": [
          {
            "name": "unique",
            "initialValue": "set()",
            "correctFinalValue": "{'SIG_1', 'SIG_2', 'SIG_3'}",
            "wrongFinalValue": "['SIG_1', 'SIG_1']",
            "typeLabel": "list"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "unique = ",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(signals)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Strip out duplicate signal IDs."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " status:",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Match against system operational status."
          },
          {
            "lineNumber": 3,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "case \"ACTIVE\":",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Execute when status is ACTIVE."
          },
          {
            "lineNumber": 4,
            "indent": 2,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(unique))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Output unique signal tally."
          }
        ],
        "correctSlotMap": {
          "slot_1": "set",
          "slot_2": "match"
        },
        "chipOptions": [
          {
            "id": "set",
            "label": "set",
            "beginnerSubLabel": "unique deduplicator"
          },
          {
            "id": "match",
            "label": "match",
            "beginnerSubLabel": "pattern switcher"
          },
          {
            "id": "dict",
            "label": "dict",
            "beginnerSubLabel": "key-value pair"
          },
          {
            "id": "case",
            "label": "case",
            "beginnerSubLabel": "branch arm"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "match"
            },
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "strips duplicates"
              },
              {
                "id": "list",
                "label": "list",
                "beginnerSubLabel": "keeps duplicates"
              },
              {
                "id": "tuple",
                "label": "tuple",
                "beginnerSubLabel": "fixed array"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "unique deduplicator"
              },
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "pattern switcher"
              },
              {
                "id": "dict",
                "label": "dict",
                "beginnerSubLabel": "key-value pair"
              },
              {
                "id": "case",
                "label": "case",
                "beginnerSubLabel": "branch arm"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "set",
                "label": "set",
                "beginnerSubLabel": "hash set deduplication"
              },
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "pattern matching"
              },
              {
                "id": "unique",
                "label": "unique",
                "beginnerSubLabel": "NumPy syntax"
              },
              {
                "id": "filter",
                "label": "filter",
                "beginnerSubLabel": "predicate iterator"
              },
              {
                "id": "switch",
                "label": "switch",
                "beginnerSubLabel": "invalid in Python"
              },
              {
                "id": "group",
                "label": "group",
                "beginnerSubLabel": "invalid syntax"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of a set like a bouncer at a party: if your name is already in the club, you cannot enter twice.",
        "xpReward": 100
      }
    ]
  },
  {
    "levelId": 7,
    "levelNumberLabel": "07",
    "title": "Pro Functions & Fast Counters",
    "subtitle": "Default arguments & lambda rules",
    "csMilestoneSummary": "Master keyword default values, *args flexible squad packs, inline lambda rules, memory-saving generators (yield), and collection Counter tallies.",
    "isFreeTier": false,
    "puzzles": [
      {
        "id": "py-l7-s0",
        "levelId": 7,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 07 • STAGE 01",
        "title": "Default Laser Power",
        "promptInstruction": "Help Koda set a backup power level to 50 so the laser fires even with no input.",
        "beginnerPlainEnglishBridge": "Default parameters give variables a fallback value if callers don't provide one.",
        "csConceptTag": "Default Parameters (Kwargs)",
        "csPedagogyNote": "In Plain English: def fire_laser(power=50) ensures the cannon always has 50 units of power.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Laser State",
          "primaryValue": "Uncharged",
          "secondaryLabel": "Default Power",
          "secondaryValue": "NONE",
          "statusBadge": "READY"
        },
        "widgetSuccessState": {
          "primaryValue": "Fired 100",
          "secondaryValue": "Power 50",
          "statusBadge": "FIRED",
          "consoleOutput": "100"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Misfire",
          "secondaryValue": "0 Power",
          "statusBadge": "MISFIRE",
          "consoleOutput": "TypeError: missing required argument",
          "consequenceReason": "Provide default power of 50 in the function parameter."
        },
        "memoryWatch": [
          {
            "name": "power",
            "initialValue": "0",
            "correctFinalValue": "50",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "def fire_laser(power=",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "):",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Set default fallback power."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "return power * 2",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Amplify output twofold."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(fire_laser())",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Test default invocation."
          }
        ],
        "correctSlotMap": {
          "slot_1": "50"
        },
        "chipOptions": [
          {
            "id": "50",
            "label": "50",
            "beginnerSubLabel": "numeric default"
          },
          {
            "id": "\"50\"",
            "label": "\"50\"",
            "beginnerSubLabel": "string text"
          },
          {
            "id": "0",
            "label": "0",
            "beginnerSubLabel": "zero power"
          },
          {
            "id": "100",
            "label": "100",
            "beginnerSubLabel": "overcharge"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "50",
                "label": "50",
                "beginnerSubLabel": "backup power"
              },
              {
                "id": "\"50\"",
                "label": "\"50\"",
                "beginnerSubLabel": "string text"
              },
              {
                "id": "None",
                "label": "None",
                "beginnerSubLabel": "empty value"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "50",
                "label": "50",
                "beginnerSubLabel": "numeric default"
              },
              {
                "id": "\"50\"",
                "label": "\"50\"",
                "beginnerSubLabel": "string text"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "zero power"
              },
              {
                "id": "100",
                "label": "100",
                "beginnerSubLabel": "overcharge"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "50",
                "label": "50",
                "beginnerSubLabel": "int default value"
              },
              {
                "id": "\"50\"",
                "label": "\"50\"",
                "beginnerSubLabel": "string distractor"
              },
              {
                "id": "0",
                "label": "0",
                "beginnerSubLabel": "nullified output"
              },
              {
                "id": "power=50",
                "label": "power=50",
                "beginnerSubLabel": "redundant kwarg"
              },
              {
                "id": "50.0",
                "label": "50.0",
                "beginnerSubLabel": "float distractor"
              },
              {
                "id": "False",
                "label": "False",
                "beginnerSubLabel": "boolean miscast"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Default values are like emergency backup batteries: if you forget to plug in, they kick in automatically.",
        "xpReward": 25
      },
      {
        "id": "py-l7-s1",
        "levelId": 7,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 07 • STAGE 02",
        "title": "Open Squad Comms",
        "promptInstruction": "Help Koda accept any number of agents into the radio call using *args.",
        "beginnerPlainEnglishBridge": "The * prefix packs an unlimited number of positional arguments into a single tuple.",
        "csConceptTag": "*args Parameter Packing",
        "csPedagogyNote": "In Plain English: *agents gathers any number of incoming agent callsigns into a tuple.",
        "widgetType": "uplink-comms",
        "widgetInitialState": {
          "primaryLabel": "Radio Channel",
          "primaryValue": "Open",
          "secondaryLabel": "Subscribers",
          "secondaryValue": "None",
          "statusBadge": "LISTENING"
        },
        "widgetSuccessState": {
          "primaryValue": "2 Connected",
          "secondaryValue": "VIPER, GHOST",
          "statusBadge": "LINKED",
          "consoleOutput": "2"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Error",
          "secondaryValue": "Overflow",
          "statusBadge": "BLOCKED",
          "consoleOutput": "TypeError: radio_call takes 1 argument",
          "consequenceReason": "Prefix the argument with * so it accepts any number of squad members."
        },
        "memoryWatch": [
          {
            "name": "connected",
            "initialValue": "0",
            "correctFinalValue": "2",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "def radio_call(",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "agents):",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Accept variable length squad roster."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "return len(agents)",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Return total active connections."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(radio_call(\"VIPER\", \"GHOST\"))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Transmit to two squad agents."
          }
        ],
        "correctSlotMap": {
          "slot_1": "*"
        },
        "chipOptions": [
          {
            "id": "*",
            "label": "*",
            "beginnerSubLabel": "pack args"
          },
          {
            "id": "**",
            "label": "**",
            "beginnerSubLabel": "keyword dict"
          },
          {
            "id": "&",
            "label": "&",
            "beginnerSubLabel": "bitwise and"
          },
          {
            "id": "%",
            "label": "%",
            "beginnerSubLabel": "modulo"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "unlimited pack"
              },
              {
                "id": "**",
                "label": "**",
                "beginnerSubLabel": "keyword dict"
              },
              {
                "id": "...",
                "label": "...",
                "beginnerSubLabel": "ellipsis"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "pack args"
              },
              {
                "id": "**",
                "label": "**",
                "beginnerSubLabel": "keyword dict"
              },
              {
                "id": "&",
                "label": "&",
                "beginnerSubLabel": "bitwise and"
              },
              {
                "id": "%",
                "label": "%",
                "beginnerSubLabel": "modulo"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "*",
                "label": "*",
                "beginnerSubLabel": "tuple unpacker"
              },
              {
                "id": "**",
                "label": "**",
                "beginnerSubLabel": "dict unpacker"
              },
              {
                "id": "args",
                "label": "args",
                "beginnerSubLabel": "missing asterisk"
              },
              {
                "id": "...",
                "label": "...",
                "beginnerSubLabel": "spread operator"
              },
              {
                "id": "&",
                "label": "&",
                "beginnerSubLabel": "C reference"
              },
              {
                "id": "*args",
                "label": "*args",
                "beginnerSubLabel": "duplicate token"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "The star symbol * acts like an expandable cargo van: pack 1, 2, or 20 squad members inside.",
        "xpReward": 25
      },
      {
        "id": "py-l7-s2",
        "levelId": 7,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 07 • STAGE 03",
        "title": "Threat Level Sorter",
        "promptInstruction": "Help Koda sort enemies by danger level in one line using a lambda rule.",
        "beginnerPlainEnglishBridge": "lambda x: ... writes a mini disposable function right where you need it.",
        "csConceptTag": "lambda Expressions",
        "csPedagogyNote": "In Plain English: key=lambda x: x['danger'] tells sort to order targets by their danger score.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Enemies Radar",
          "primaryValue": "Unsorted",
          "secondaryLabel": "Target Lock",
          "secondaryValue": "NONE",
          "statusBadge": "TRACKING"
        },
        "widgetSuccessState": {
          "primaryValue": "Sorted",
          "secondaryValue": "Locked: SCOUT",
          "statusBadge": "LOCKED",
          "consoleOutput": "'SCOUT'"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Chaos",
          "secondaryValue": "No Lock",
          "statusBadge": "MISMATCH",
          "consoleOutput": "TypeError: '<' not supported between instances of dict",
          "consequenceReason": "Use lambda to tell sort which dictionary key to compare."
        },
        "memoryWatch": [
          {
            "name": "top_threat",
            "initialValue": "None",
            "correctFinalValue": "'SCOUT'",
            "wrongFinalValue": "None",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "targets.sort(key=",
                "tokenType": "function"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " x: x[\"danger\"])",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Specify inline sorting criterion."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(targets[0][\"name\"])",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Display highest priority target."
          }
        ],
        "correctSlotMap": {
          "slot_1": "lambda"
        },
        "chipOptions": [
          {
            "id": "lambda",
            "label": "lambda",
            "beginnerSubLabel": "quick formula"
          },
          {
            "id": "def",
            "label": "def",
            "beginnerSubLabel": "formal function"
          },
          {
            "id": "key",
            "label": "key",
            "beginnerSubLabel": "redundant param"
          },
          {
            "id": "rule",
            "label": "rule",
            "beginnerSubLabel": "invalid keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "lambda",
                "label": "lambda",
                "beginnerSubLabel": "quick inline formula"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "multiline statement"
              },
              {
                "id": "func",
                "label": "func",
                "beginnerSubLabel": "invalid keyword"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "lambda",
                "label": "lambda",
                "beginnerSubLabel": "quick formula"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "formal function"
              },
              {
                "id": "key",
                "label": "key",
                "beginnerSubLabel": "redundant param"
              },
              {
                "id": "rule",
                "label": "rule",
                "beginnerSubLabel": "invalid keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "lambda",
                "label": "lambda",
                "beginnerSubLabel": "anonymous expression"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "statement illegal here"
              },
              {
                "id": "function",
                "label": "function",
                "beginnerSubLabel": "JS syntax"
              },
              {
                "id": "fn",
                "label": "fn",
                "beginnerSubLabel": "Rust syntax"
              },
              {
                "id": "key",
                "label": "key",
                "beginnerSubLabel": "parameter collision"
              },
              {
                "id": "lambda:",
                "label": "lambda:",
                "beginnerSubLabel": "colon syntax trap"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "lambda is like a quick disposable sticky note formula: calculate and discard immediately.",
        "xpReward": 30
      },
      {
        "id": "py-l7-s3",
        "levelId": 7,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 07 • STAGE 04",
        "title": "Live Radar Stream",
        "promptInstruction": "Help Koda send one radar ping at a time to save memory using yield.",
        "beginnerPlainEnglishBridge": "yield pauses the function and emits a single value, resuming only when the caller asks for more.",
        "csConceptTag": "yield & Generators",
        "csPedagogyNote": "In Plain English: yield p emits one radar ping at a time without loading a billion pings into RAM.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "RAM Overhead",
          "primaryValue": "0 MB",
          "secondaryLabel": "Stream Engine",
          "secondaryValue": "PAUSED",
          "statusBadge": "READY"
        },
        "widgetSuccessState": {
          "primaryValue": "0 MB",
          "secondaryValue": "Streaming",
          "statusBadge": "STREAMING",
          "consoleOutput": "<generator ping_sweep>"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Overload",
          "secondaryValue": "Exited Early",
          "statusBadge": "ABORTED",
          "consoleOutput": "Exited after 1 ping (Used return instead of yield)",
          "consequenceReason": "Use yield so the generator yields each ping without closing."
        },
        "memoryWatch": [
          {
            "name": "generator_state",
            "initialValue": "'READY'",
            "correctFinalValue": "'SUSPENDED'",
            "wrongFinalValue": "'CLOSED'",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "def ping_sweep():",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Define lazy generator routine."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "for p in pings:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Iterate across radar sweep data."
          },
          {
            "lineNumber": 3,
            "indent": 2,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " p",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Emit one ping and pause function."
          }
        ],
        "correctSlotMap": {
          "slot_1": "yield"
        },
        "chipOptions": [
          {
            "id": "yield",
            "label": "yield",
            "beginnerSubLabel": "pause & emit item"
          },
          {
            "id": "return",
            "label": "return",
            "beginnerSubLabel": "terminates function"
          },
          {
            "id": "print",
            "label": "print",
            "beginnerSubLabel": "display only"
          },
          {
            "id": "push",
            "label": "push",
            "beginnerSubLabel": "invalid keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "yield",
                "label": "yield",
                "beginnerSubLabel": "pause & emit item"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "exits immediately"
              },
              {
                "id": "send",
                "label": "send",
                "beginnerSubLabel": "socket method"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "yield",
                "label": "yield",
                "beginnerSubLabel": "pause & emit item"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "terminates function"
              },
              {
                "id": "print",
                "label": "print",
                "beginnerSubLabel": "display only"
              },
              {
                "id": "push",
                "label": "push",
                "beginnerSubLabel": "invalid keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "yield",
                "label": "yield",
                "beginnerSubLabel": "generator yield statement"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "premature loop exit"
              },
              {
                "id": "yield from",
                "label": "yield from",
                "beginnerSubLabel": "subgenerator syntax"
              },
              {
                "id": "emit",
                "label": "emit",
                "beginnerSubLabel": "event emitter"
              },
              {
                "id": "break",
                "label": "break",
                "beginnerSubLabel": "loop abort"
              },
              {
                "id": "continue",
                "label": "continue",
                "beginnerSubLabel": "skip iteration"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of yield like a pez dispenser: it pops out one candy whenever you tilt it, waiting for the next request.",
        "xpReward": 35
      },
      {
        "id": "py-l7-s4",
        "levelId": 7,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 07 • STAGE 05",
        "title": "Intrusion Tally",
        "promptInstruction": "Help Koda count how many times each hacker IP hit the firewall instantly.",
        "beginnerPlainEnglishBridge": "Counter automatically counts frequencies of every item in a list.",
        "csConceptTag": "Boss: collections.Counter",
        "csPedagogyNote": "In Plain English: Counter(hacker_ips) returns a dictionary counting every occurrence of each address.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Firewall Hits",
          "primaryValue": "12 Packets",
          "secondaryLabel": "Target IP",
          "secondaryValue": "192.168.1.5",
          "statusBadge": "ANALYZING"
        },
        "widgetSuccessState": {
          "primaryValue": "4 Attacks",
          "secondaryValue": "Target Locked",
          "statusBadge": "THREAT MITIGATED",
          "consoleOutput": "4"
        },
        "widgetDefaultFailState": {
          "primaryValue": "No Tally",
          "secondaryValue": "Missing Count",
          "statusBadge": "BYPASSED",
          "consoleOutput": "KeyError: '192.168.1.5'",
          "consequenceReason": "Import and initialize collections.Counter to tally IP hits."
        },
        "memoryWatch": [
          {
            "name": "target_hits",
            "initialValue": "0",
            "correctFinalValue": "4",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "from collections import ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              }
            ],
            "explanationOnTrace": "Import frequency counter utility."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "tally = ",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": "(hacker_ips)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Count incoming hacker IP frequencies."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(tally[\"192.168.1.5\"])",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Display hits from primary adversary."
          }
        ],
        "correctSlotMap": {
          "slot_1": "Counter",
          "slot_2": "Counter"
        },
        "chipOptions": [
          {
            "id": "Counter",
            "label": "Counter",
            "beginnerSubLabel": "tally frequency"
          },
          {
            "id": "count",
            "label": "count",
            "beginnerSubLabel": "list method"
          },
          {
            "id": "sum",
            "label": "sum",
            "beginnerSubLabel": "addition tool"
          },
          {
            "id": "tally",
            "label": "tally",
            "beginnerSubLabel": "invalid name"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "Counter"
            },
            "chips": [
              {
                "id": "Counter",
                "label": "Counter",
                "beginnerSubLabel": "instant tally dict"
              },
              {
                "id": "defaultdict",
                "label": "defaultdict",
                "beginnerSubLabel": "fallback dict"
              },
              {
                "id": "deque",
                "label": "deque",
                "beginnerSubLabel": "fast queue"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "Counter",
                "label": "Counter",
                "beginnerSubLabel": "tally frequency"
              },
              {
                "id": "count",
                "label": "count",
                "beginnerSubLabel": "list method"
              },
              {
                "id": "sum",
                "label": "sum",
                "beginnerSubLabel": "addition tool"
              },
              {
                "id": "tally",
                "label": "tally",
                "beginnerSubLabel": "invalid name"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "Counter",
                "label": "Counter",
                "beginnerSubLabel": "multiset frequency class"
              },
              {
                "id": "defaultdict",
                "label": "defaultdict",
                "beginnerSubLabel": "mapping default factory"
              },
              {
                "id": "OrderedDict",
                "label": "OrderedDict",
                "beginnerSubLabel": "keyed sequence"
              },
              {
                "id": "count",
                "label": "count",
                "beginnerSubLabel": "method not class"
              },
              {
                "id": "Freq",
                "label": "Freq",
                "beginnerSubLabel": "nonexistent utility"
              },
              {
                "id": "Histogram",
                "label": "Histogram",
                "beginnerSubLabel": "visualization class"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Counter is like a handheld clicker at the doorway counting how many times each person enters.",
        "xpReward": 100
      }
    ]
  },
  {
    "levelId": 8,
    "levelNumberLabel": "08",
    "title": "Files, JSON & Secret Codes",
    "subtitle": "File safety & data parsing",
    "csMilestoneSummary": "Master with open file context blocks, json.loads string parsing, Path.exists disk verification, re.findall regex extraction, and encrypted JSON intel decoding.",
    "isFreeTier": false,
    "puzzles": [
      {
        "id": "py-l8-s0",
        "levelId": 8,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 08 • STAGE 01",
        "title": "Safe Log Reader",
        "promptInstruction": "Help Koda open the mission log safely so it automatically closes when done.",
        "beginnerPlainEnglishBridge": "with open(...) as file automatically closes the file even if errors happen.",
        "csConceptTag": "Context Managers (with open)",
        "csPedagogyNote": "In Plain English: with open('log.txt') as file protects against memory leaks by auto-closing the file.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "File System",
          "primaryValue": "log.txt",
          "secondaryLabel": "Handle State",
          "secondaryValue": "CLOSED",
          "statusBadge": "STANDBY"
        },
        "widgetSuccessState": {
          "primaryValue": "128 Bytes",
          "secondaryValue": "Auto-Closed",
          "statusBadge": "READ COMPLETE",
          "consoleOutput": "128"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Leaked Handle",
          "secondaryValue": "Dangling",
          "statusBadge": "LEAK",
          "consoleOutput": "ResourceWarning: unclosed file",
          "consequenceReason": "Use with and as to create an auto-closing file block."
        },
        "memoryWatch": [
          {
            "name": "bytes_read",
            "initialValue": "0",
            "correctFinalValue": "128",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " open(\"log.txt\") ",
                "tokenType": "function"
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": " file:",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Open file with safe auto-closing context."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "data = file.read()",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Read file contents into buffer."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(data))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Verify byte payload size."
          }
        ],
        "correctSlotMap": {
          "slot_1": "with",
          "slot_2": "as"
        },
        "chipOptions": [
          {
            "id": "with",
            "label": "with",
            "beginnerSubLabel": "context manager"
          },
          {
            "id": "as",
            "label": "as",
            "beginnerSubLabel": "variable alias"
          },
          {
            "id": "open",
            "label": "open",
            "beginnerSubLabel": "redundant function"
          },
          {
            "id": "using",
            "label": "using",
            "beginnerSubLabel": "C# syntax"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "as"
            },
            "chips": [
              {
                "id": "with",
                "label": "with",
                "beginnerSubLabel": "auto-closing block"
              },
              {
                "id": "try",
                "label": "try",
                "beginnerSubLabel": "error handler"
              },
              {
                "id": "while",
                "label": "while",
                "beginnerSubLabel": "loop keyword"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "with",
                "label": "with",
                "beginnerSubLabel": "context manager"
              },
              {
                "id": "as",
                "label": "as",
                "beginnerSubLabel": "variable alias"
              },
              {
                "id": "open",
                "label": "open",
                "beginnerSubLabel": "redundant function"
              },
              {
                "id": "using",
                "label": "using",
                "beginnerSubLabel": "C# syntax"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "with",
                "label": "with",
                "beginnerSubLabel": "resource manager"
              },
              {
                "id": "as",
                "label": "as",
                "beginnerSubLabel": "variable binder"
              },
              {
                "id": "using",
                "label": "using",
                "beginnerSubLabel": "unsupported syntax"
              },
              {
                "id": "into",
                "label": "into",
                "beginnerSubLabel": "SQL/bash trap"
              },
              {
                "id": "from",
                "label": "from",
                "beginnerSubLabel": "import keyword"
              },
              {
                "id": "for",
                "label": "for",
                "beginnerSubLabel": "iteration keyword"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of with open like an airlock: enter, do your mission, and the door seals automatically behind you.",
        "xpReward": 25
      },
      {
        "id": "py-l8-s1",
        "levelId": 8,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 08 • STAGE 02",
        "title": "Unpack Agent Save File",
        "promptInstruction": "Help Koda turn the raw JSON text packet into a usable Python dictionary.",
        "beginnerPlainEnglishBridge": "json.loads() parses JSON string text into native Python dictionaries.",
        "csConceptTag": "json.loads()",
        "csPedagogyNote": "In Plain English: json.loads(text) turns raw text like '{\"name\": \"ZERO\"}' into real Python dictionary keys.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Incoming Packet",
          "primaryValue": "{\"name\":\"ZERO\"}",
          "secondaryLabel": "Parser State",
          "secondaryValue": "RAW STRING",
          "statusBadge": "WAITING"
        },
        "widgetSuccessState": {
          "primaryValue": "ZERO",
          "secondaryValue": "dict Key Active",
          "statusBadge": "PARSED",
          "consoleOutput": "'ZERO'"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Parse Error",
          "secondaryValue": "TypeError",
          "statusBadge": "CRASH",
          "consoleOutput": "AttributeError: 'str' object has no attribute 'read'",
          "consequenceReason": "Use json.loads() for string data (the 's' stands for string)."
        },
        "memoryWatch": [
          {
            "name": "agent_data",
            "initialValue": "{}",
            "correctFinalValue": "{'name': 'ZERO'}",
            "wrongFinalValue": "{}",
            "typeLabel": "dict"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "import json",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Load JSON standard library."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "agent_data = json.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(raw_text)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Unpack text string into dictionary."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(agent_data[\"name\"])",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Verify extracted operative name."
          }
        ],
        "correctSlotMap": {
          "slot_1": "loads"
        },
        "chipOptions": [
          {
            "id": "loads",
            "label": "loads",
            "beginnerSubLabel": "parse text string"
          },
          {
            "id": "load",
            "label": "load",
            "beginnerSubLabel": "parse file object"
          },
          {
            "id": "dumps",
            "label": "dumps",
            "beginnerSubLabel": "serialize to text"
          },
          {
            "id": "parse",
            "label": "parse",
            "beginnerSubLabel": "JS keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "loads",
                "label": "loads",
                "beginnerSubLabel": "loads from string"
              },
              {
                "id": "dumps",
                "label": "dumps",
                "beginnerSubLabel": "dumps to string"
              },
              {
                "id": "load",
                "label": "load",
                "beginnerSubLabel": "reads from file"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "loads",
                "label": "loads",
                "beginnerSubLabel": "parse text string"
              },
              {
                "id": "load",
                "label": "load",
                "beginnerSubLabel": "parse file object"
              },
              {
                "id": "dumps",
                "label": "dumps",
                "beginnerSubLabel": "serialize to text"
              },
              {
                "id": "parse",
                "label": "parse",
                "beginnerSubLabel": "JS keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "loads",
                "label": "loads",
                "beginnerSubLabel": "load string parser"
              },
              {
                "id": "load",
                "label": "load",
                "beginnerSubLabel": "file descriptor loader"
              },
              {
                "id": "dumps",
                "label": "dumps",
                "beginnerSubLabel": "string serializer"
              },
              {
                "id": "dump",
                "label": "dump",
                "beginnerSubLabel": "file serializer"
              },
              {
                "id": "decode",
                "label": "decode",
                "beginnerSubLabel": "codec method"
              },
              {
                "id": "parse",
                "label": "parse",
                "beginnerSubLabel": "JSON.parse JS syntax"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Remember: loads ends with 's' because it reads a String; load reads a file.",
        "xpReward": 25
      },
      {
        "id": "py-l8-s2",
        "levelId": 8,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 08 • STAGE 03",
        "title": "Vault Door Check",
        "promptInstruction": "Help Koda check if the secret vault file actually exists before reading it.",
        "beginnerPlainEnglishBridge": "Path.exists() checks if a file is present on disk before running read operations.",
        "csConceptTag": "pathlib.Path.exists()",
        "csPedagogyNote": "In Plain English: Path('vault.key').exists() returns True or False without causing FileNotFoundError.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Disk Probe",
          "primaryValue": "vault.key",
          "secondaryLabel": "Presence",
          "secondaryValue": "CHECKING",
          "statusBadge": "SCANNING"
        },
        "widgetSuccessState": {
          "primaryValue": "Present",
          "secondaryValue": "Vault found",
          "statusBadge": "VERIFIED",
          "consoleOutput": "Vault found"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Missing",
          "secondaryValue": "Crash",
          "statusBadge": "UNCHECKED",
          "consoleOutput": "FileNotFoundError: vault.key not found",
          "consequenceReason": "Call .exists() on the Path object to prevent crashes."
        },
        "memoryWatch": [
          {
            "name": "vault_status",
            "initialValue": "'UNCHECKED'",
            "correctFinalValue": "'VERIFIED'",
            "wrongFinalValue": "'UNCHECKED'",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "from pathlib import Path",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Import modern file path tool."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "if Path(\"vault.key\").",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "():",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Test file presence on disk."
          },
          {
            "lineNumber": 3,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Vault found\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Acknowledge verified vault presence."
          }
        ],
        "correctSlotMap": {
          "slot_1": "exists"
        },
        "chipOptions": [
          {
            "id": "exists",
            "label": "exists",
            "beginnerSubLabel": "disk check"
          },
          {
            "id": "is_file",
            "label": "is_file",
            "beginnerSubLabel": "type checker"
          },
          {
            "id": "found",
            "label": "found",
            "beginnerSubLabel": "invalid method"
          },
          {
            "id": "has_file",
            "label": "has_file",
            "beginnerSubLabel": "invalid method"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "exists",
                "label": "exists",
                "beginnerSubLabel": "checks disk presence"
              },
              {
                "id": "is_file",
                "label": "is_file",
                "beginnerSubLabel": "checks file type"
              },
              {
                "id": "open",
                "label": "open",
                "beginnerSubLabel": "reads file"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "exists",
                "label": "exists",
                "beginnerSubLabel": "disk check"
              },
              {
                "id": "is_file",
                "label": "is_file",
                "beginnerSubLabel": "type checker"
              },
              {
                "id": "found",
                "label": "found",
                "beginnerSubLabel": "invalid method"
              },
              {
                "id": "has_file",
                "label": "has_file",
                "beginnerSubLabel": "invalid method"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "exists",
                "label": "exists",
                "beginnerSubLabel": "path existence test"
              },
              {
                "id": "exists()",
                "label": "exists()",
                "beginnerSubLabel": "redundant parens"
              },
              {
                "id": "is_file",
                "label": "is_file",
                "beginnerSubLabel": "specific file check"
              },
              {
                "id": "stat",
                "label": "stat",
                "beginnerSubLabel": "metadata getter"
              },
              {
                "id": "isfile",
                "label": "isfile",
                "beginnerSubLabel": "legacy os.path"
              },
              {
                "id": "check",
                "label": "check",
                "beginnerSubLabel": "nonexistent method"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of exists() like ringing the doorbell before trying to push the door open.",
        "xpReward": 30
      },
      {
        "id": "py-l8-s3",
        "levelId": 8,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 08 • STAGE 04",
        "title": "Passcode Hunter",
        "promptInstruction": "Help Koda pull the hidden 4-digit codes out of the noisy radio chatter.",
        "beginnerPlainEnglishBridge": "re.findall() returns every substring in text matching the pattern regex.",
        "csConceptTag": "re.findall() Pattern Extraction",
        "csPedagogyNote": "In Plain English: re.findall(r'\\d{4}', chatter) sweeps for all 4-digit numerical passcode combos.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Radio Chatter",
          "primaryValue": "Noisy Feed",
          "secondaryLabel": "Codes Extracted",
          "secondaryValue": "0",
          "statusBadge": "SCANNING"
        },
        "widgetSuccessState": {
          "primaryValue": "2 Codes",
          "secondaryValue": "1337, 9021",
          "statusBadge": "EXTRACTED",
          "consoleOutput": "2"
        },
        "widgetDefaultFailState": {
          "primaryValue": "1 Code",
          "secondaryValue": "Incomplete",
          "statusBadge": "PARTIAL",
          "consoleOutput": "1 (Used search instead of findall)",
          "consequenceReason": "Use findall to extract every code rather than stopping at the first one."
        },
        "memoryWatch": [
          {
            "name": "codes",
            "initialValue": "[]",
            "correctFinalValue": "['1337', '9021']",
            "wrongFinalValue": "[]",
            "typeLabel": "list"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "import re",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Load regular expression engine."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "codes = re.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(r\"\\d{4}\", chatter)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Find all 4-digit code sequences."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(codes))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Output total verified code count."
          }
        ],
        "correctSlotMap": {
          "slot_1": "findall"
        },
        "chipOptions": [
          {
            "id": "findall",
            "label": "findall",
            "beginnerSubLabel": "all pattern matches"
          },
          {
            "id": "match",
            "label": "match",
            "beginnerSubLabel": "beginning only"
          },
          {
            "id": "search",
            "label": "search",
            "beginnerSubLabel": "first match only"
          },
          {
            "id": "extract",
            "label": "extract",
            "beginnerSubLabel": "invalid function"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "findall",
                "label": "findall",
                "beginnerSubLabel": "grabs all matches"
              },
              {
                "id": "search",
                "label": "search",
                "beginnerSubLabel": "first match only"
              },
              {
                "id": "split",
                "label": "split",
                "beginnerSubLabel": "breaks text"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "findall",
                "label": "findall",
                "beginnerSubLabel": "all pattern matches"
              },
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "beginning only"
              },
              {
                "id": "search",
                "label": "search",
                "beginnerSubLabel": "first match only"
              },
              {
                "id": "extract",
                "label": "extract",
                "beginnerSubLabel": "invalid function"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "findall",
                "label": "findall",
                "beginnerSubLabel": "all regex occurrences"
              },
              {
                "id": "search",
                "label": "search",
                "beginnerSubLabel": "single match object"
              },
              {
                "id": "match",
                "label": "match",
                "beginnerSubLabel": "anchored to start"
              },
              {
                "id": "sub",
                "label": "sub",
                "beginnerSubLabel": "regex substitution"
              },
              {
                "id": "find_all",
                "label": "find_all",
                "beginnerSubLabel": "bs4 syntax trap"
              },
              {
                "id": "grep",
                "label": "grep",
                "beginnerSubLabel": "shell utility"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "findall acts like a metal detector sweeping the entire beach and scooping every coin it finds.",
        "xpReward": 35
      },
      {
        "id": "py-l8-s4",
        "levelId": 8,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 08 • STAGE 05",
        "title": "Encrypted Intel Decoder",
        "promptInstruction": "Help Koda load a JSON packet, verify the file path, and extract the key.",
        "beginnerPlainEnglishBridge": "Combine context management with file-based JSON loading for robust file reads.",
        "csConceptTag": "Boss: File JSON Parser",
        "csPedagogyNote": "In Plain English: with open('intel.json') as file: data = json.load(file) unseals the master cipher.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Vault Lock",
          "primaryValue": "ENCRYPTED",
          "secondaryLabel": "Target File",
          "secondaryValue": "intel.json",
          "statusBadge": "SEALED"
        },
        "widgetSuccessState": {
          "primaryValue": "OMEGA_99",
          "secondaryValue": "Decoded",
          "statusBadge": "CIPHER CRACKED",
          "consoleOutput": "'OMEGA_99'"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Locked",
          "secondaryValue": "Error",
          "statusBadge": "BLOCKED",
          "consoleOutput": "TypeError: the JSON object must be str, bytes or bytearray",
          "consequenceReason": "Use as file for the handle and json.load(file) to parse from the file pointer."
        },
        "memoryWatch": [
          {
            "name": "master_key",
            "initialValue": "None",
            "correctFinalValue": "'OMEGA_99'",
            "wrongFinalValue": "None",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "with open(\"intel.json\") ",
                "tokenType": "function"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " file:",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Bind file handle safely."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "data = json.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": "(file)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Load JSON dictionary from file stream."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(data[\"master_key\"])",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Extract and display decrypted master key."
          }
        ],
        "correctSlotMap": {
          "slot_1": "as",
          "slot_2": "load"
        },
        "chipOptions": [
          {
            "id": "as",
            "label": "as",
            "beginnerSubLabel": "alias variable"
          },
          {
            "id": "load",
            "label": "load",
            "beginnerSubLabel": "parse file object"
          },
          {
            "id": "loads",
            "label": "loads",
            "beginnerSubLabel": "parse text string"
          },
          {
            "id": "in",
            "label": "in",
            "beginnerSubLabel": "containment"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "load"
            },
            "chips": [
              {
                "id": "as",
                "label": "as",
                "beginnerSubLabel": "file handle binder"
              },
              {
                "id": "into",
                "label": "into",
                "beginnerSubLabel": "SQL trap"
              },
              {
                "id": "with",
                "label": "with",
                "beginnerSubLabel": "block opener"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "as",
                "label": "as",
                "beginnerSubLabel": "alias variable"
              },
              {
                "id": "load",
                "label": "load",
                "beginnerSubLabel": "parse file object"
              },
              {
                "id": "loads",
                "label": "loads",
                "beginnerSubLabel": "parse text string"
              },
              {
                "id": "in",
                "label": "in",
                "beginnerSubLabel": "containment"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "as",
                "label": "as",
                "beginnerSubLabel": "context alias"
              },
              {
                "id": "load",
                "label": "load",
                "beginnerSubLabel": "file object parser"
              },
              {
                "id": "loads",
                "label": "loads",
                "beginnerSubLabel": "string parser trap"
              },
              {
                "id": "to",
                "label": "to",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "read",
                "label": "read",
                "beginnerSubLabel": "raw string reader"
              },
              {
                "id": "decode",
                "label": "decode",
                "beginnerSubLabel": "byte converter"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Use as file to open the safe deposit box, and json.load to read what is inside.",
        "xpReward": 100
      }
    ]
  },
  {
    "levelId": 9,
    "levelNumberLabel": "09",
    "title": "Timers, RNG & Security Locks",
    "subtitle": "System clocks, hashes & dice rolls",
    "csMilestoneSummary": "Master datetime timestamp tracking, random.randint dice rolls, hashlib.sha256 security digests, raise custom alarm errors, and dual-layer mainframe vault auth.",
    "isFreeTier": false,
    "puzzles": [
      {
        "id": "py-l9-s0",
        "levelId": 9,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 09 • STAGE 01",
        "title": "Shield Cooldown Timer",
        "promptInstruction": "Help Koda stamp the exact current time to calculate shield cooldowns.",
        "beginnerPlainEnglishBridge": "datetime.now() captures the real-world system clock down to the microsecond.",
        "csConceptTag": "datetime.now()",
        "csPedagogyNote": "In Plain English: from datetime import datetime gives you datetime.now() to measure cooldown durations.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Shield Matrix",
          "primaryValue": "Depleted",
          "secondaryLabel": "Cooldown Clock",
          "secondaryValue": "STOPPED",
          "statusBadge": "COOLDOWN"
        },
        "widgetSuccessState": {
          "primaryValue": "Active",
          "secondaryValue": "Timer Initialized",
          "statusBadge": "RECHARGING",
          "consoleOutput": "Shield timer initialized"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Offline",
          "secondaryValue": "No Timestamp",
          "statusBadge": "HALT",
          "consoleOutput": "ImportError: cannot import name",
          "consequenceReason": "Import the datetime class from the datetime module."
        },
        "memoryWatch": [
          {
            "name": "cooldown_active",
            "initialValue": "False",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "from datetime import ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              }
            ],
            "explanationOnTrace": "Import datetime stamp class."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "now = ",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ".now()",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Capture current real-world timestamp."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Shield timer initialized\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Confirm cooldown timer started."
          }
        ],
        "correctSlotMap": {
          "slot_1": "datetime",
          "slot_2": "datetime"
        },
        "chipOptions": [
          {
            "id": "datetime",
            "label": "datetime",
            "beginnerSubLabel": "timestamp class"
          },
          {
            "id": "date",
            "label": "date",
            "beginnerSubLabel": "day only"
          },
          {
            "id": "timedelta",
            "label": "timedelta",
            "beginnerSubLabel": "duration span"
          },
          {
            "id": "now",
            "label": "now",
            "beginnerSubLabel": "method name"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "datetime"
            },
            "chips": [
              {
                "id": "datetime",
                "label": "datetime",
                "beginnerSubLabel": "date & time tool"
              },
              {
                "id": "time",
                "label": "time",
                "beginnerSubLabel": "time-only module"
              },
              {
                "id": "calendar",
                "label": "calendar",
                "beginnerSubLabel": "calendar tool"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "datetime",
                "label": "datetime",
                "beginnerSubLabel": "timestamp class"
              },
              {
                "id": "date",
                "label": "date",
                "beginnerSubLabel": "day only"
              },
              {
                "id": "timedelta",
                "label": "timedelta",
                "beginnerSubLabel": "duration span"
              },
              {
                "id": "now",
                "label": "now",
                "beginnerSubLabel": "method name"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "datetime",
                "label": "datetime",
                "beginnerSubLabel": "datetime class"
              },
              {
                "id": "time",
                "label": "time",
                "beginnerSubLabel": "time module/class"
              },
              {
                "id": "timedelta",
                "label": "timedelta",
                "beginnerSubLabel": "duration object"
              },
              {
                "id": "timezone",
                "label": "timezone",
                "beginnerSubLabel": "offset class"
              },
              {
                "id": "clock",
                "label": "clock",
                "beginnerSubLabel": "deprecated function"
              },
              {
                "id": "epoch",
                "label": "epoch",
                "beginnerSubLabel": "nonexistent module"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "datetime is like a digital watch on your wrist stamping the exact second an ability is triggered.",
        "xpReward": 25
      },
      {
        "id": "py-l9-s1",
        "levelId": 9,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 09 • STAGE 02",
        "title": "Critical Hit Roll",
        "promptInstruction": "Help Koda roll random bonus damage between 10 and 25.",
        "beginnerPlainEnglishBridge": "random.randint(a, b) rolls a random whole number where both ends are included.",
        "csConceptTag": "random.randint()",
        "csPedagogyNote": "In Plain English: random.randint(10, 25) rolls a random dice number from 10 up to 25 inclusive.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Base Damage",
          "primaryValue": "50 DMG",
          "secondaryLabel": "Bonus Roll",
          "secondaryValue": "+0",
          "statusBadge": "READY"
        },
        "widgetSuccessState": {
          "primaryValue": "Critical Hit",
          "secondaryValue": "+22 DMG",
          "statusBadge": "CRIT ROLLED",
          "consoleOutput": "Crit rolled: True"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Missed Crit",
          "secondaryValue": "None",
          "statusBadge": "FAILED",
          "consoleOutput": "AttributeError: 'module' has no attribute",
          "consequenceReason": "Use randint for random integers between two bounds."
        },
        "memoryWatch": [
          {
            "name": "crit_applied",
            "initialValue": "False",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "import random",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Load random number generator."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "bonus = random.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(10, 25)",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Roll between 10 and 25."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Crit rolled:\", bonus >= 10)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Confirm crit was generated within range."
          }
        ],
        "correctSlotMap": {
          "slot_1": "randint"
        },
        "chipOptions": [
          {
            "id": "randint",
            "label": "randint",
            "beginnerSubLabel": "random whole number"
          },
          {
            "id": "randrange",
            "label": "randrange",
            "beginnerSubLabel": "exclusive range"
          },
          {
            "id": "choice",
            "label": "choice",
            "beginnerSubLabel": "random list item"
          },
          {
            "id": "dice",
            "label": "dice",
            "beginnerSubLabel": "invalid function"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "randint",
                "label": "randint",
                "beginnerSubLabel": "inclusive random integer"
              },
              {
                "id": "choice",
                "label": "choice",
                "beginnerSubLabel": "picks from list"
              },
              {
                "id": "random",
                "label": "random",
                "beginnerSubLabel": "0.0 to 1.0 float"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "randint",
                "label": "randint",
                "beginnerSubLabel": "random whole number"
              },
              {
                "id": "randrange",
                "label": "randrange",
                "beginnerSubLabel": "exclusive range"
              },
              {
                "id": "choice",
                "label": "choice",
                "beginnerSubLabel": "random list item"
              },
              {
                "id": "dice",
                "label": "dice",
                "beginnerSubLabel": "invalid function"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "randint",
                "label": "randint",
                "beginnerSubLabel": "inclusive int generator"
              },
              {
                "id": "randrange",
                "label": "randrange",
                "beginnerSubLabel": "step-based range"
              },
              {
                "id": "uniform",
                "label": "uniform",
                "beginnerSubLabel": "floating point range"
              },
              {
                "id": "choice",
                "label": "choice",
                "beginnerSubLabel": "element selector"
              },
              {
                "id": "random",
                "label": "random",
                "beginnerSubLabel": "0-1 float multiplier"
              },
              {
                "id": "sample",
                "label": "sample",
                "beginnerSubLabel": "subset sampler"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of randint like rolling a 20-sided critical hit die in an RPG game.",
        "xpReward": 25
      },
      {
        "id": "py-l9-s2",
        "levelId": 9,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 09 • STAGE 03",
        "title": "Keycard Fingerprint",
        "promptInstruction": "Help Koda lock the password into a scramble-proof SHA-256 code.",
        "beginnerPlainEnglishBridge": "hashlib.sha256() turns text bytes into a fixed-length cryptographic signature.",
        "csConceptTag": "hashlib.sha256() Cryptography",
        "csPedagogyNote": "In Plain English: hashlib.sha256(b'secret').hexdigest() creates a 64-character unforgeable digital seal.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Input Key",
          "primaryValue": "b\"secret\"",
          "secondaryLabel": "Hash Digest",
          "secondaryValue": "PLAINTEXT",
          "statusBadge": "UNENCRYPTED"
        },
        "widgetSuccessState": {
          "primaryValue": "256-Bit Seal",
          "secondaryValue": "64 Hex Digits",
          "statusBadge": "ENCRYPTED",
          "consoleOutput": "64"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Unsecured",
          "secondaryValue": "Plaintext",
          "statusBadge": "VULNERABLE",
          "consoleOutput": "AttributeError: 'module' has no attribute",
          "consequenceReason": "Use hashlib.sha256 to hash the keycard payload."
        },
        "memoryWatch": [
          {
            "name": "hash_length",
            "initialValue": "0",
            "correctFinalValue": "64",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "import hashlib",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Load crypto hashing module."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "hash = hashlib.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(b\"secret\").hexdigest()",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Scramble byte string into 64-char hex digest."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(len(hash))",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Confirm fixed 64-char hash digest length."
          }
        ],
        "correctSlotMap": {
          "slot_1": "sha256"
        },
        "chipOptions": [
          {
            "id": "sha256",
            "label": "sha256",
            "beginnerSubLabel": "secure 256-bit hash"
          },
          {
            "id": "sha1",
            "label": "sha1",
            "beginnerSubLabel": "compromised hash"
          },
          {
            "id": "encode",
            "label": "encode",
            "beginnerSubLabel": "string method"
          },
          {
            "id": "encrypt",
            "label": "encrypt",
            "beginnerSubLabel": "invalid function"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "sha256",
                "label": "sha256",
                "beginnerSubLabel": "military encryption hash"
              },
              {
                "id": "md5",
                "label": "md5",
                "beginnerSubLabel": "weak legacy hash"
              },
              {
                "id": "base64",
                "label": "base64",
                "beginnerSubLabel": "reversible encode"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "sha256",
                "label": "sha256",
                "beginnerSubLabel": "secure 256-bit hash"
              },
              {
                "id": "sha1",
                "label": "sha1",
                "beginnerSubLabel": "compromised hash"
              },
              {
                "id": "encode",
                "label": "encode",
                "beginnerSubLabel": "string method"
              },
              {
                "id": "encrypt",
                "label": "encrypt",
                "beginnerSubLabel": "invalid function"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "sha256",
                "label": "sha256",
                "beginnerSubLabel": "SHA-2 algorithm"
              },
              {
                "id": "sha512",
                "label": "sha512",
                "beginnerSubLabel": "512-bit digest"
              },
              {
                "id": "md5",
                "label": "md5",
                "beginnerSubLabel": "legacy hash"
              },
              {
                "id": "hexdigest",
                "label": "hexdigest",
                "beginnerSubLabel": "finalization method"
              },
              {
                "id": "digest",
                "label": "digest",
                "beginnerSubLabel": "raw byte output"
              },
              {
                "id": "pbkdf2",
                "label": "pbkdf2",
                "beginnerSubLabel": "key derivation"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "A cryptographic hash is like a meat grinder: you can grind meat into sausage, but you cannot reverse sausage into meat.",
        "xpReward": 30
      },
      {
        "id": "py-l9-s3",
        "levelId": 9,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 09 • STAGE 04",
        "title": "Trigger Intruder Alarm",
        "promptInstruction": "Help Koda sound an intentional alarm error when a fake badge is scanned.",
        "beginnerPlainEnglishBridge": "raise deliberately throws an exception when illegal operations or intruders are detected.",
        "csConceptTag": "raise Exceptions",
        "csPedagogyNote": "In Plain English: raise ValueError('ALARM') immediately pulls the fire alarm and halts execution.",
        "widgetType": "firewall-gate",
        "widgetInitialState": {
          "primaryLabel": "Badge Scanner",
          "primaryValue": "Fake ID",
          "secondaryLabel": "Alarm System",
          "secondaryValue": "SILENT",
          "statusBadge": "ALERT"
        },
        "widgetSuccessState": {
          "primaryValue": "Intruder Alert",
          "secondaryValue": "Alarm Sounded",
          "statusBadge": "LOCKDOWN",
          "consoleOutput": "ValueError: ALARM"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Intruder Passed",
          "secondaryValue": "Alarm Failed",
          "statusBadge": "BREACHED",
          "consoleOutput": "Script continued (Alarm not raised)",
          "consequenceReason": "Use raise to trip the alarm exception."
        },
        "memoryWatch": [
          {
            "name": "alarm_status",
            "initialValue": "'SILENT'",
            "correctFinalValue": "'TRIGGERED'",
            "wrongFinalValue": "'SILENT'",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "if not valid_badge:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Check for unverified operative badge."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " ValueError(\"ALARM\")",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Trigger intentional intruder alarm exception."
          }
        ],
        "correctSlotMap": {
          "slot_1": "raise"
        },
        "chipOptions": [
          {
            "id": "raise",
            "label": "raise",
            "beginnerSubLabel": "trigger alarm"
          },
          {
            "id": "throw",
            "label": "throw",
            "beginnerSubLabel": "JS keyword"
          },
          {
            "id": "error",
            "label": "error",
            "beginnerSubLabel": "invalid keyword"
          },
          {
            "id": "assert",
            "label": "assert",
            "beginnerSubLabel": "test keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "raise",
                "label": "raise",
                "beginnerSubLabel": "triggers error intentionally"
              },
              {
                "id": "throw",
                "label": "throw",
                "beginnerSubLabel": "JS/Java syntax"
              },
              {
                "id": "return",
                "label": "return",
                "beginnerSubLabel": "quietly returns"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "raise",
                "label": "raise",
                "beginnerSubLabel": "trigger alarm"
              },
              {
                "id": "throw",
                "label": "throw",
                "beginnerSubLabel": "JS keyword"
              },
              {
                "id": "error",
                "label": "error",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "assert",
                "label": "assert",
                "beginnerSubLabel": "test keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "raise",
                "label": "raise",
                "beginnerSubLabel": "exception trigger"
              },
              {
                "id": "throw",
                "label": "throw",
                "beginnerSubLabel": "JavaScript trap"
              },
              {
                "id": "except",
                "label": "except",
                "beginnerSubLabel": "catch block keyword"
              },
              {
                "id": "finally",
                "label": "finally",
                "beginnerSubLabel": "cleanup block"
              },
              {
                "id": "assert",
                "label": "assert",
                "beginnerSubLabel": "assertion statement"
              },
              {
                "id": "fail",
                "label": "fail",
                "beginnerSubLabel": "invalid syntax"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "raise is like smashing the glass and pulling the emergency fire alarm lever.",
        "xpReward": 35
      },
      {
        "id": "py-l9-s4",
        "levelId": 9,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 09 • STAGE 05",
        "title": "Mainframe Vault Lock",
        "promptInstruction": "Help Koda verify a keycard fingerprint and roll a random decryption seed.",
        "beginnerPlainEnglishBridge": "SHA-256 requires raw byte inputs indicated by the b prefix like b'key'.",
        "csConceptTag": "Boss: Crypto Bytes & RNG",
        "csPedagogyNote": "In Plain English: hashlib.sha256(b'key') mandates bytes; a normal string causes a TypeError.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Vault Lock",
          "primaryValue": "SEALED",
          "secondaryLabel": "Decryption Seed",
          "secondaryValue": "NONE",
          "statusBadge": "LOCKED"
        },
        "widgetSuccessState": {
          "primaryValue": "UNLOCKED",
          "secondaryValue": "Seed Verified",
          "statusBadge": "MAINFRAME BREACHED",
          "consoleOutput": "Seed & Key verified"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Lockout",
          "secondaryValue": "TypeError",
          "statusBadge": "CRASH",
          "consoleOutput": "TypeError: Unicode-objects must be encoded before hashing",
          "consequenceReason": "Pass a byte string literal b'key' to sha256."
        },
        "memoryWatch": [
          {
            "name": "vault_auth",
            "initialValue": "'LOCKED'",
            "correctFinalValue": "'UNLOCKED'",
            "wrongFinalValue": "'LOCKED'",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "seed = random.randint(1, 99)",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Generate random decryption seed."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "hash = hashlib.sha256(",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": ").hexdigest()",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Hash key bytes into SHA-256 seal."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Seed & Key verified\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Confirm dual-factor auth success."
          }
        ],
        "correctSlotMap": {
          "slot_1": "b\"key\""
        },
        "chipOptions": [
          {
            "id": "b\"key\"",
            "label": "b\"key\"",
            "beginnerSubLabel": "byte string format"
          },
          {
            "id": "\"key\"",
            "label": "\"key\"",
            "beginnerSubLabel": "missing b prefix"
          },
          {
            "id": "bytes(key)",
            "label": "bytes(key)",
            "beginnerSubLabel": "undefined var"
          },
          {
            "id": "[key]",
            "label": "[key]",
            "beginnerSubLabel": "list format"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "b\"key\"",
                "label": "b\"key\"",
                "beginnerSubLabel": "byte string payload"
              },
              {
                "id": "\"key\"",
                "label": "\"key\"",
                "beginnerSubLabel": "text missing bytes"
              },
              {
                "id": "123",
                "label": "123",
                "beginnerSubLabel": "numeric value"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "b\"key\"",
                "label": "b\"key\"",
                "beginnerSubLabel": "byte string format"
              },
              {
                "id": "\"key\"",
                "label": "\"key\"",
                "beginnerSubLabel": "missing b prefix"
              },
              {
                "id": "bytes(key)",
                "label": "bytes(key)",
                "beginnerSubLabel": "undefined var"
              },
              {
                "id": "[key]",
                "label": "[key]",
                "beginnerSubLabel": "list format"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "b\"key\"",
                "label": "b\"key\"",
                "beginnerSubLabel": "raw byte literal"
              },
              {
                "id": "\"key\"",
                "label": "\"key\"",
                "beginnerSubLabel": "unencoded string trap"
              },
              {
                "id": "key.encode()",
                "label": "key.encode()",
                "beginnerSubLabel": "unbound variable"
              },
              {
                "id": "str(key)",
                "label": "str(key)",
                "beginnerSubLabel": "invalid casting"
              },
              {
                "id": "bytes(\"key\")",
                "label": "bytes(\"key\")",
                "beginnerSubLabel": "missing encoding"
              },
              {
                "id": "r\"key\"",
                "label": "r\"key\"",
                "beginnerSubLabel": "raw regex string"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Cryptographic functions only accept bytes: put a 'b' right in front of the quotation marks.",
        "xpReward": 100
      }
    ]
  },
  {
    "levelId": 10,
    "levelNumberLabel": "10",
    "title": "Cyber-Ops Classes",
    "subtitle": "Blueprints, methods & swarms",
    "csMilestoneSummary": "Master class blueprints, __init__ and self instance initialization, custom action methods, super() class inheritance, and full autonomous commander loop.",
    "isFreeTier": false,
    "puzzles": [
      {
        "id": "py-l10-s0",
        "levelId": 10,
        "stepIndex": 0,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 10 • STAGE 01",
        "title": "Drone Blueprint",
        "promptInstruction": "Help Koda create a reusable CyberDrone blueprint.",
        "beginnerPlainEnglishBridge": "The class keyword creates a blueprint used to manufacture many matching objects.",
        "csConceptTag": "class Definition",
        "csPedagogyNote": "In Plain English: class CyberDrone: acts like an architectural schematic for assembling combat drones.",
        "widgetType": "cyber-deck",
        "widgetInitialState": {
          "primaryLabel": "Factory",
          "primaryValue": "Idle",
          "secondaryLabel": "Blueprint",
          "secondaryValue": "NONE",
          "statusBadge": "OFFLINE"
        },
        "widgetSuccessState": {
          "primaryValue": "Online",
          "secondaryValue": "CyberDrone",
          "statusBadge": "BLUEPRINT READY",
          "consoleOutput": "Blueprint ready"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Syntax Error",
          "secondaryValue": "None",
          "statusBadge": "HALT",
          "consoleOutput": "SyntaxError: invalid syntax",
          "consequenceReason": "Use the class keyword to create an object blueprint."
        },
        "memoryWatch": [
          {
            "name": "blueprint_type",
            "initialValue": "None",
            "correctFinalValue": "'CyberDrone'",
            "wrongFinalValue": "None",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": " CyberDrone:",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Declare class blueprint header."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "pass",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Placeholder body for empty blueprint."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Blueprint ready\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Confirm class is compiled."
          }
        ],
        "correctSlotMap": {
          "slot_1": "class"
        },
        "chipOptions": [
          {
            "id": "class",
            "label": "class",
            "beginnerSubLabel": "object blueprint"
          },
          {
            "id": "def",
            "label": "def",
            "beginnerSubLabel": "function creator"
          },
          {
            "id": "object",
            "label": "object",
            "beginnerSubLabel": "base class"
          },
          {
            "id": "type",
            "label": "type",
            "beginnerSubLabel": "metaclass"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "class",
                "label": "class",
                "beginnerSubLabel": "blueprint creator"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "function creator"
              },
              {
                "id": "struct",
                "label": "struct",
                "beginnerSubLabel": "C syntax"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "class",
                "label": "class",
                "beginnerSubLabel": "object blueprint"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "function creator"
              },
              {
                "id": "object",
                "label": "object",
                "beginnerSubLabel": "base class"
              },
              {
                "id": "type",
                "label": "type",
                "beginnerSubLabel": "metaclass"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "class",
                "label": "class",
                "beginnerSubLabel": "class statement"
              },
              {
                "id": "def",
                "label": "def",
                "beginnerSubLabel": "function statement"
              },
              {
                "id": "struct",
                "label": "struct",
                "beginnerSubLabel": "C/Rust keyword"
              },
              {
                "id": "interface",
                "label": "interface",
                "beginnerSubLabel": "TS/Java syntax"
              },
              {
                "id": "template",
                "label": "template",
                "beginnerSubLabel": "C++ syntax"
              },
              {
                "id": "model",
                "label": "model",
                "beginnerSubLabel": "ORM keyword"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Think of a class like a cookie cutter: shape the cutter once, and you can punch out 100 cookies.",
        "xpReward": 25
      },
      {
        "id": "py-l10-s1",
        "levelId": 10,
        "stepIndex": 1,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 1: Instant Recognition",
        "scenarioBadge": "WORLD 10 • STAGE 02",
        "title": "Spawn Setup",
        "promptInstruction": "Help Koda give every new drone its own name and 100 energy.",
        "beginnerPlainEnglishBridge": "__init__ is the setup routine that runs the moment a new drone is manufactured.",
        "csConceptTag": "__init__ Constructor & self",
        "csPedagogyNote": "In Plain English: def __init__(self, name): self.energy = 100 attaches individual energy to each specific drone.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Factory Output",
          "primaryValue": "Uninitialized",
          "secondaryLabel": "Drone Energy",
          "secondaryValue": "0",
          "statusBadge": "ASSEMBLING"
        },
        "widgetSuccessState": {
          "primaryValue": "VIPER",
          "secondaryValue": "100 Energy",
          "statusBadge": "ONLINE",
          "consoleOutput": "d.energy == 100"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Glitch",
          "secondaryValue": "No Energy",
          "statusBadge": "DEFECT",
          "consoleOutput": "AttributeError: 'Drone' object has no attribute 'energy'",
          "consequenceReason": "Define __init__ and assign self.energy = 100."
        },
        "memoryWatch": [
          {
            "name": "d.energy",
            "initialValue": "0",
            "correctFinalValue": "100",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "class Drone:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Drone blueprint class."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "def ",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "(self, name):",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Setup constructor on birth."
          },
          {
            "lineNumber": 3,
            "indent": 2,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_2",
                "placeholder": "[SLOT_2]"
              },
              {
                "kind": "text",
                "content": ".energy = 100",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Store energy directly on this drone."
          }
        ],
        "correctSlotMap": {
          "slot_1": "__init__",
          "slot_2": "self"
        },
        "chipOptions": [
          {
            "id": "__init__",
            "label": "__init__",
            "beginnerSubLabel": "setup dunder"
          },
          {
            "id": "self",
            "label": "self",
            "beginnerSubLabel": "instance pointer"
          },
          {
            "id": "this",
            "label": "this",
            "beginnerSubLabel": "JS syntax trap"
          },
          {
            "id": "__setup__",
            "label": "__setup__",
            "beginnerSubLabel": "invalid dunder"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {
              "slot_2": "self"
            },
            "chips": [
              {
                "id": "__init__",
                "label": "__init__",
                "beginnerSubLabel": "setup method on spawn"
              },
              {
                "id": "__new__",
                "label": "__new__",
                "beginnerSubLabel": "allocator"
              },
              {
                "id": "start",
                "label": "start",
                "beginnerSubLabel": "custom name"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "__init__",
                "label": "__init__",
                "beginnerSubLabel": "setup dunder"
              },
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "instance pointer"
              },
              {
                "id": "this",
                "label": "this",
                "beginnerSubLabel": "JS syntax trap"
              },
              {
                "id": "__setup__",
                "label": "__setup__",
                "beginnerSubLabel": "invalid dunder"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1",
              "slot_2"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "__init__",
                "label": "__init__",
                "beginnerSubLabel": "constructor initialization"
              },
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "instance binder"
              },
              {
                "id": "this",
                "label": "this",
                "beginnerSubLabel": "JavaScript keyword"
              },
              {
                "id": "Drone",
                "label": "Drone",
                "beginnerSubLabel": "class reference trap"
              },
              {
                "id": "cls",
                "label": "cls",
                "beginnerSubLabel": "classmethod param"
              },
              {
                "id": "__init",
                "label": "__init",
                "beginnerSubLabel": "missing underscores"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "__init__ is the birth certificate: the moment a unit spawns into the world, this runs to set up its stats.",
        "xpReward": 25
      },
      {
        "id": "py-l10-s2",
        "levelId": 10,
        "stepIndex": 2,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 10 • STAGE 03",
        "title": "Unit Special Move",
        "promptInstruction": "Help Koda add a scan_area action button inside the drone blueprint.",
        "beginnerPlainEnglishBridge": "Every method inside a class takes self as its first parameter to know which drone called it.",
        "csConceptTag": "Class Methods & self",
        "csPedagogyNote": "In Plain English: def scan_area(self): gives every individual drone the ability to trigger a radar scan.",
        "widgetType": "radar-scan",
        "widgetInitialState": {
          "primaryLabel": "Drone Action",
          "primaryValue": "Idle",
          "secondaryLabel": "Method Binding",
          "secondaryValue": "UNBOUND",
          "statusBadge": "WAITING"
        },
        "widgetSuccessState": {
          "primaryValue": "Area scanned",
          "secondaryValue": "self linked",
          "statusBadge": "ACTION EXECUTED",
          "consoleOutput": "Area scanned"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Error",
          "secondaryValue": "No self",
          "statusBadge": "FAILED",
          "consoleOutput": "TypeError: scan_area takes 0 positional arguments but 1 was given",
          "consequenceReason": "Put self as the first parameter so Python knows which drone is acting."
        },
        "memoryWatch": [
          {
            "name": "drones_online",
            "initialValue": "0",
            "correctFinalValue": "1",
            "wrongFinalValue": "0",
            "typeLabel": "int"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "class Drone:",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Drone base blueprint."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "def scan_area(",
                "tokenType": "keyword"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "):",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Receive current drone instance as self."
          },
          {
            "lineNumber": 3,
            "indent": 2,
            "segments": [
              {
                "kind": "text",
                "content": "print(\"Area scanned\")",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Execute scan action."
          }
        ],
        "correctSlotMap": {
          "slot_1": "self"
        },
        "chipOptions": [
          {
            "id": "self",
            "label": "self",
            "beginnerSubLabel": "instance receiver"
          },
          {
            "id": "this",
            "label": "this",
            "beginnerSubLabel": "JS trap"
          },
          {
            "id": "cls",
            "label": "cls",
            "beginnerSubLabel": "class receiver"
          },
          {
            "id": "None",
            "label": "None",
            "beginnerSubLabel": "missing arg"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "links action to unit"
              },
              {
                "id": "this",
                "label": "this",
                "beginnerSubLabel": "JS keyword"
              },
              {
                "id": "drone",
                "label": "drone",
                "beginnerSubLabel": "hardcoded name"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "instance receiver"
              },
              {
                "id": "this",
                "label": "this",
                "beginnerSubLabel": "JS trap"
              },
              {
                "id": "cls",
                "label": "cls",
                "beginnerSubLabel": "class receiver"
              },
              {
                "id": "None",
                "label": "None",
                "beginnerSubLabel": "missing arg"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "first method parameter"
              },
              {
                "id": "this",
                "label": "this",
                "beginnerSubLabel": "JavaScript this"
              },
              {
                "id": "cls",
                "label": "cls",
                "beginnerSubLabel": "classmethod receiver"
              },
              {
                "id": "*args",
                "label": "*args",
                "beginnerSubLabel": "catch-all args"
              },
              {
                "id": "void",
                "label": "void",
                "beginnerSubLabel": "C++ return type"
              },
              {
                "id": "self:",
                "label": "self:",
                "beginnerSubLabel": "syntax colon trap"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "self is Python's way of saying 'me, myself, and I' — it tells the function which specific drone is firing.",
        "xpReward": 30
      },
      {
        "id": "py-l10-s3",
        "levelId": 10,
        "stepIndex": 3,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 2: Cause & Effect",
        "scenarioBadge": "WORLD 10 • STAGE 04",
        "title": "Stealth Upgrade",
        "promptInstruction": "Help Koda build a StealthDrone that borrows all basic drone powers.",
        "beginnerPlainEnglishBridge": "super().__init__() calls the parent class setup so you don't repeat code.",
        "csConceptTag": "Inheritance & super()",
        "csPedagogyNote": "In Plain English: class StealthDrone(Drone): with super().__init__() inherits all standard drone weaponry.",
        "widgetType": "game-shield",
        "widgetInitialState": {
          "primaryLabel": "Unit Class",
          "primaryValue": "StealthDrone",
          "secondaryLabel": "Inheritance",
          "secondaryValue": "PENDING",
          "statusBadge": "UPGRADING"
        },
        "widgetSuccessState": {
          "primaryValue": "Stealth Online",
          "secondaryValue": "100 HP Inherited",
          "statusBadge": "INHERITED",
          "consoleOutput": "StealthDrone initialized"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Failed Clone",
          "secondaryValue": "0 HP",
          "statusBadge": "DEFECT",
          "consoleOutput": "AttributeError: parent __init__ was never called",
          "consequenceReason": "Call super().__init__() to run the parent blueprint's setup."
        },
        "memoryWatch": [
          {
            "name": "stealth_active",
            "initialValue": "False",
            "correctFinalValue": "True",
            "wrongFinalValue": "False",
            "typeLabel": "bool"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "class StealthDrone(Drone):",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Subclass inherits from base Drone."
          },
          {
            "lineNumber": 2,
            "indent": 1,
            "segments": [
              {
                "kind": "text",
                "content": "def __init__(self):",
                "tokenType": "keyword"
              }
            ],
            "explanationOnTrace": "Child class constructor."
          },
          {
            "lineNumber": 3,
            "indent": 2,
            "segments": [
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "().__init__()",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Invoke parent initialization routine."
          }
        ],
        "correctSlotMap": {
          "slot_1": "super"
        },
        "chipOptions": [
          {
            "id": "super",
            "label": "super",
            "beginnerSubLabel": "parent delegate"
          },
          {
            "id": "Drone",
            "label": "Drone",
            "beginnerSubLabel": "unbound parent call"
          },
          {
            "id": "parent",
            "label": "parent",
            "beginnerSubLabel": "invalid keyword"
          },
          {
            "id": "base",
            "label": "base",
            "beginnerSubLabel": "C# keyword"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "super",
                "label": "super",
                "beginnerSubLabel": "calls parent blueprint"
              },
              {
                "id": "parent",
                "label": "parent",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "Drone",
                "label": "Drone",
                "beginnerSubLabel": "skips setup helper"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "super",
                "label": "super",
                "beginnerSubLabel": "parent delegate"
              },
              {
                "id": "Drone",
                "label": "Drone",
                "beginnerSubLabel": "unbound parent call"
              },
              {
                "id": "parent",
                "label": "parent",
                "beginnerSubLabel": "invalid keyword"
              },
              {
                "id": "base",
                "label": "base",
                "beginnerSubLabel": "C# keyword"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "super",
                "label": "super",
                "beginnerSubLabel": "super() proxy object"
              },
              {
                "id": "super(self)",
                "label": "super(self)",
                "beginnerSubLabel": "invalid py3 args"
              },
              {
                "id": "parent",
                "label": "parent",
                "beginnerSubLabel": "nonexistent proxy"
              },
              {
                "id": "base",
                "label": "base",
                "beginnerSubLabel": "C# keyword"
              },
              {
                "id": "Drone",
                "label": "Drone",
                "beginnerSubLabel": "missing self binding"
              },
              {
                "id": "self",
                "label": "self",
                "beginnerSubLabel": "circular constructor"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "super() is like inheriting your parents' genetic traits before equipping your own custom tactical gear.",
        "xpReward": 35
      },
      {
        "id": "py-l10-s4",
        "levelId": 10,
        "stepIndex": 4,
        "gameType": "slot-snapper",
        "difficultyStage": "Stage 3: Boss Feature Build",
        "scenarioBadge": "WORLD 10 • STAGE 05",
        "title": "Autonomous Swarm Commander",
        "promptInstruction": "Help Koda spawn a commander unit and trigger its abilities to shut down the core.",
        "beginnerPlainEnglishBridge": "Instantiate the Commander class and invoke its shutdown method to clear the game.",
        "csConceptTag": "Final Boss: End-to-End OOP Synthesis",
        "csPedagogyNote": "In Plain English: boss = Commander() followed by boss.shutdown_core() deactivates the rogue citadel mainframe.",
        "widgetType": "reactor-core",
        "widgetInitialState": {
          "primaryLabel": "Citadel Core",
          "primaryValue": "CRITICAL 100%",
          "secondaryLabel": "Commander Unit",
          "secondaryValue": "AWAITING ORDER",
          "statusBadge": "HOSTILE OVERLOAD"
        },
        "widgetSuccessState": {
          "primaryValue": "CORE OFFLINE",
          "secondaryValue": "Swarm Subdued",
          "statusBadge": "CITADEL CONQUERED",
          "consoleOutput": "'CORE OFFLINE'"
        },
        "widgetDefaultFailState": {
          "primaryValue": "Meltdown",
          "secondaryValue": "Method Missing",
          "statusBadge": "CORE COLLAPSE",
          "consoleOutput": "AttributeError: 'Commander' object has no attribute",
          "consequenceReason": "Call boss.shutdown_core() to trigger the final failsafe sequence."
        },
        "memoryWatch": [
          {
            "name": "boss.status",
            "initialValue": "'ARMED'",
            "correctFinalValue": "'CORE OFFLINE'",
            "wrongFinalValue": "'ARMED'",
            "typeLabel": "str"
          }
        ],
        "codeLines": [
          {
            "lineNumber": 1,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "boss = Commander()",
                "tokenType": "variable"
              }
            ],
            "explanationOnTrace": "Instantiate elite autonomous unit."
          },
          {
            "lineNumber": 2,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "boss.",
                "tokenType": "variable"
              },
              {
                "kind": "slot",
                "slotId": "slot_1",
                "placeholder": "[SLOT_1]"
              },
              {
                "kind": "text",
                "content": "()",
                "tokenType": "literal"
              }
            ],
            "explanationOnTrace": "Trigger core shutdown subroutine."
          },
          {
            "lineNumber": 3,
            "indent": 0,
            "segments": [
              {
                "kind": "text",
                "content": "print(boss.status)",
                "tokenType": "function"
              }
            ],
            "explanationOnTrace": "Display final mainframe offline status."
          }
        ],
        "correctSlotMap": {
          "slot_1": "shutdown_core"
        },
        "chipOptions": [
          {
            "id": "shutdown_core",
            "label": "shutdown_core",
            "beginnerSubLabel": "trigger kill switch"
          },
          {
            "id": "destroy",
            "label": "destroy",
            "beginnerSubLabel": "invalid method"
          },
          {
            "id": "disconnect",
            "label": "disconnect",
            "beginnerSubLabel": "wrong action"
          },
          {
            "id": "exit",
            "label": "exit",
            "beginnerSubLabel": "system exit"
          }
        ],
        "difficultyTuning": {
          "vibecoder": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "shutdown_core",
                "label": "shutdown_core",
                "beginnerSubLabel": "deactivates mainframe"
              },
              {
                "id": "power_up",
                "label": "power_up",
                "beginnerSubLabel": "powers up boss"
              },
              {
                "id": "restart",
                "label": "restart",
                "beginnerSubLabel": "reboots boss"
              }
            ],
            "hintAutoOpen": true
          },
          "beginner": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "shutdown_core",
                "label": "shutdown_core",
                "beginnerSubLabel": "trigger kill switch"
              },
              {
                "id": "destroy",
                "label": "destroy",
                "beginnerSubLabel": "invalid method"
              },
              {
                "id": "disconnect",
                "label": "disconnect",
                "beginnerSubLabel": "wrong action"
              },
              {
                "id": "exit",
                "label": "exit",
                "beginnerSubLabel": "system exit"
              }
            ],
            "hintAutoOpen": false
          },
          "intermediate": {
            "openSlots": [
              "slot_1"
            ],
            "prefilledSlots": {},
            "chips": [
              {
                "id": "shutdown_core",
                "label": "shutdown_core",
                "beginnerSubLabel": "core shutdown method"
              },
              {
                "id": "shutdown_core()",
                "label": "shutdown_core()",
                "beginnerSubLabel": "double parens trap"
              },
              {
                "id": "terminate",
                "label": "terminate",
                "beginnerSubLabel": "nonexistent method"
              },
              {
                "id": "destroy_core",
                "label": "destroy_core",
                "beginnerSubLabel": "near-miss name"
              },
              {
                "id": "self.shutdown",
                "label": "self.shutdown",
                "beginnerSubLabel": "invalid outside class"
              },
              {
                "id": "boss_kill",
                "label": "boss_kill",
                "beginnerSubLabel": "invalid method"
              }
            ],
            "hintAutoOpen": false
          }
        },
        "visualHint": "Call the shutdown_core method on the boss object to drop the reactor rods and neutralize the rogue citadel.",
        "xpReward": 100
      }
    ]
  }
];

export const QUICK_DRILL_CHALLENGES: Record<string, PuzzleStep> = {
  'bug-hunt': PYTHON_LEVELS[0].puzzles[2],
  'output-predictor': PYTHON_LEVELS[0].puzzles[1],
  'speed-loops': PYTHON_LEVELS[2].puzzles[1],
};
