import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Bug,
  Terminal,
  Zap,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  RotateCcw,
  Play,
  Flame,
  Award,
} from 'lucide-react';
import { playUiTick, playSuccess, playError } from '../../utils/soundEngine';
import { shuffleArray } from '../../utils/progressionStore';

/* ----------------------------------------------------------------------------
   QUESTION BANK 1: BUG HUNT
   ---------------------------------------------------------------------------- */
interface BugFixOption {
  id: string;
  label: string;
  code: string;
  isCorrect: boolean;
  explanation: string;
}

interface BugHuntQuestion {
  id: string;
  minLevel: number;
  title: string;
  scenario: string;
  codeSnippet: string;
  bugLine: number;
  fixes: BugFixOption[];
  xpReward: number;
}

const BUG_HUNT_BANK: BugHuntQuestion[] = [
  {
    id: 'bh-101',
    minLevel: 1,
    title: 'Unquoted String Value',
    scenario: 'The profile script fails with a NameError because text was written without quotes.',
    codeSnippet: '# Store active display name\nusername = Alex_07\nprint("Welcome:", username)',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Wrap text in quotes',
        code: 'username = "Alex_07"',
        isCorrect: true,
        explanation: 'Text values in Python must be wrapped in quotes to form a string literal.',
      },
      {
        id: 'p2',
        label: 'Use equality check',
        code: 'username == Alex_07',
        isCorrect: false,
        explanation: 'Double equals compares values; assigning a string still requires single = and quotes.',
      },
      {
        id: 'p3',
        label: 'Capitalize variable name',
        code: 'Username = Alex_07',
        isCorrect: false,
        explanation: 'Changing capitalization does not turn an unquoted identifier into a string.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-102',
    minLevel: 1,
    title: 'Misspelled Print Function',
    scenario: 'The status check stops because of a typo in Python’s built-in print function.',
    codeSnippet: '# Log startup status\nprnt("System ready")\nstatus = "online"',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Fix function spelling',
        code: 'print("System ready")',
        isCorrect: true,
        explanation: 'Python’s standard console output function is spelled print(...).',
      },
      {
        id: 'p2',
        label: 'Use echo command',
        code: 'echo("System ready")',
        isCorrect: false,
        explanation: 'echo is a terminal shell command, not a built-in Python function.',
      },
      {
        id: 'p3',
        label: 'Omit parentheses',
        code: 'print "System ready"',
        isCorrect: false,
        explanation: 'Python 3 requires parentheses around print arguments.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-103',
    minLevel: 1,
    title: 'Reversed Assignment Order',
    scenario: 'Initializing the player score failed because the number and variable name were swapped.',
    codeSnippet: '# Initialize starting score\n100 = player_score\nprint("Score:", player_score)',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Place variable on the left',
        code: 'player_score = 100',
        isCorrect: true,
        explanation: 'In Python assignments, the variable name must always sit on the left of =.',
      },
      {
        id: 'p2',
        label: 'Use a colon instead',
        code: '100 : player_score',
        isCorrect: false,
        explanation: 'Colons start code blocks or dictionary entries, not variable assignments.',
      },
      {
        id: 'p3',
        label: 'Quote the number',
        code: '"100" = player_score',
        isCorrect: false,
        explanation: 'You cannot assign a variable into a string literal.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-201',
    minLevel: 2,
    title: 'Missing Colon in Conditional',
    scenario: 'The threshold check fails to parse because the if-statement header is missing its colon.',
    codeSnippet: 'battery = 15\nif battery < 20\n    print("Low power alert")',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'End header with a colon',
        code: 'if battery < 20:',
        isCorrect: true,
        explanation: 'Control-flow headers (if, elif, else, for, while) must end with a colon (:).',
      },
      {
        id: 'p2',
        label: 'Wrap with curly braces',
        code: 'if {battery < 20}',
        isCorrect: false,
        explanation: 'Python uses colons and indentation for blocks rather than curly braces.',
      },
      {
        id: 'p3',
        label: 'Add a then keyword',
        code: 'if battery < 20 then',
        isCorrect: false,
        explanation: 'Python syntax does not include a "then" keyword.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-202',
    minLevel: 2,
    title: 'Assignment Inside If Condition',
    scenario: 'Membership verification raises a SyntaxError because = was used instead of ==.',
    codeSnippet: 'tier = "GOLD"\nif tier = "GOLD":\n    print("Access granted")',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Compare with double equals',
        code: 'if tier == "GOLD":',
        isCorrect: true,
        explanation: 'Use = to assign a value and == to compare two values for equality.',
      },
      {
        id: 'p2',
        label: 'Use triple equals',
        code: 'if tier === "GOLD":',
        isCorrect: false,
        explanation: '=== is JavaScript syntax; Python uses == for equality checks.',
      },
      {
        id: 'p3',
        label: 'Use plain English words',
        code: 'if tier is equal to "GOLD":',
        isCorrect: false,
        explanation: 'Python comparisons require the == operator.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-301',
    minLevel: 3,
    title: 'Infinite While Loop',
    scenario: 'The retry loop never finishes because the counter variable is never updated inside the loop body.',
    codeSnippet: 'attempts = 0\nwhile attempts < 3:\n    print("Retrying request...")\nprint("Done")',
    bugLine: 3,
    fixes: [
      {
        id: 'p1',
        label: 'Increment counter in loop',
        code: '    attempts += 1',
        isCorrect: true,
        explanation: 'Incrementing attempts ensures attempts < 3 eventually becomes False so the loop exits.',
      },
      {
        id: 'p2',
        label: 'Swap while for if',
        code: 'if attempts < 3:',
        isCorrect: false,
        explanation: 'Switching to if executes the body only once instead of repeating 3 times.',
      },
      {
        id: 'p3',
        label: 'Decrement counter',
        code: '    attempts -= 1',
        isCorrect: false,
        explanation: 'Subtracting 1 moves attempts further below 3, keeping the loop running forever.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-401',
    minLevel: 4,
    title: 'Unsupported List Method',
    scenario: 'The shopping cart update fails because .add() does not exist on Python lists.',
    codeSnippet: 'cart = ["notebook", "pen"]\ncart.add("eraser")\nprint(cart)',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Use .append() on lists',
        code: 'cart.append("eraser")',
        isCorrect: true,
        explanation: 'Python lists use .append(item) to add an element to the end.',
      },
      {
        id: 'p2',
        label: 'Use .push() instead',
        code: 'cart.push("eraser")',
        isCorrect: false,
        explanation: '.push() belongs to JavaScript arrays rather than Python lists.',
      },
      {
        id: 'p3',
        label: 'Use .insertEnd()',
        code: 'cart.insertEnd("eraser")',
        isCorrect: false,
        explanation: 'insertEnd is not a valid list method in Python.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-501',
    minLevel: 5,
    title: 'Function Missing Return',
    scenario: 'The discount helper leaves total as None because the function computes a value without returning it.',
    codeSnippet: 'def double_points(pts):\n    result = pts * 2\n\ntotal = double_points(50)\nprint("Total:", total)',
    bugLine: 2,
    fixes: [
      {
        id: 'p1',
        label: 'Return computed value',
        code: '    return result',
        isCorrect: true,
        explanation: 'Functions return None unless they explicitly send back a value with return.',
      },
      {
        id: 'p2',
        label: 'Assign a local variable total',
        code: '    total = result',
        isCorrect: false,
        explanation: 'Assigning total inside the function only creates a local variable, not a return value.',
      },
      {
        id: 'p3',
        label: 'Print result inside function',
        code: '    print(result)',
        isCorrect: false,
        explanation: 'Printing displays text on screen, but total still receives None.',
      },
    ],
    xpReward: 15,
  },
  {
    id: 'bh-801',
    minLevel: 8,
    title: 'json.load vs json.loads',
    scenario: 'The configuration parser fails because json.load expects a file stream, not a string.',
    codeSnippet: 'import json\nraw = \'{"user": "Koda", "tier": 1}\'\ndata = json.load(raw)\nprint(data["user"])',
    bugLine: 3,
    fixes: [
      {
        id: 'p1',
        label: 'Use json.loads() for strings',
        code: 'data = json.loads(raw)',
        isCorrect: true,
        explanation: 'json.loads parses a JSON-formatted string; json.load reads from an open file.',
      },
      {
        id: 'p2',
        label: 'Cast string with dict()',
        code: 'data = dict(raw)',
        isCorrect: false,
        explanation: 'dict() cannot parse JSON string formatting directly.',
      },
      {
        id: 'p3',
        label: 'Call .toJson() on string',
        code: 'data = raw.toJson()',
        isCorrect: false,
        explanation: 'Python strings do not have a .toJson() method.',
      },
    ],
    xpReward: 20,
  },
  {
    id: 'bh-1001',
    minLevel: 10,
    title: 'Missing self Parameter',
    scenario: 'Calling the class method raises a TypeError because the instance reference parameter is missing.',
    codeSnippet: 'class Account:\n    def __init__(self, balance):\n        self.balance = balance\n    def show():\n        print(self.balance)',
    bugLine: 4,
    fixes: [
      {
        id: 'p1',
        label: 'Accept self as first parameter',
        code: '    def show(self):',
        isCorrect: true,
        explanation: 'Instance methods in Python must accept self as their first parameter.',
      },
      {
        id: 'p2',
        label: 'Remove the def keyword',
        code: '    show():',
        isCorrect: false,
        explanation: 'All methods inside a class require the def keyword.',
      },
      {
        id: 'p3',
        label: 'Use this instead of self',
        code: '    def show(this):',
        isCorrect: false,
        explanation: 'self is required so the body can access self.balance consistently.',
      },
    ],
    xpReward: 20,
  },
];

/* ----------------------------------------------------------------------------
   QUESTION BANK 2: OUTPUT TRACE
   ---------------------------------------------------------------------------- */
interface OutputTraceOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface OutputTraceQuestion {
  id: string;
  minLevel: number;
  title: string;
  codeSnippet: string;
  options: OutputTraceOption[];
  explanation: string;
  xpReward: number;
}

const OUTPUT_TRACE_BANK: OutputTraceQuestion[] = [
  {
    id: 'op-101',
    minLevel: 1,
    title: 'Operator Precedence',
    codeSnippet: 'x = 10\ny = 5\nprint(x + y * 2)',
    options: [
      { id: 'o1', text: '30', isCorrect: false },
      { id: 'o2', text: '20', isCorrect: true },
      { id: 'o3', text: '15', isCorrect: false },
      { id: 'o4', text: '100', isCorrect: false },
    ],
    explanation: 'Multiplication runs before addition: 5 * 2 = 10, then 10 + 10 = 20.',
    xpReward: 15,
  },
  {
    id: 'op-102',
    minLevel: 1,
    title: 'String Concatenation',
    codeSnippet: 'prefix = "PRO"\ntag = "007"\nprint(prefix + "_" + tag)',
    options: [
      { id: 'o1', text: 'PRO_007', isCorrect: true },
      { id: 'o2', text: 'PRO + 007', isCorrect: false },
      { id: 'o3', text: 'PRO007', isCorrect: false },
      { id: 'o4', text: 'Error', isCorrect: false },
    ],
    explanation: 'The + operator joins the three strings in order into "PRO_007".',
    xpReward: 15,
  },
  {
    id: 'op-201',
    minLevel: 2,
    title: 'Elif Branch Selection',
    codeSnippet: 'score = 45\nif score >= 80:\n    print("HIGH")\nelif score >= 40:\n    print("MID")\nelse:\n    print("LOW")',
    options: [
      { id: 'o1', text: 'HIGH', isCorrect: false },
      { id: 'o2', text: 'MID', isCorrect: true },
      { id: 'o3', text: 'LOW', isCorrect: false },
      { id: 'o4', text: 'MID \\n LOW', isCorrect: false },
    ],
    explanation: '45 is below 80, but satisfies score >= 40, so the elif branch runs once.',
    xpReward: 15,
  },
  {
    id: 'op-202',
    minLevel: 2,
    title: 'Boolean AND Evaluation',
    codeSnippet: 'verified = True\nlevel = 3\nprint(verified and level >= 4)',
    options: [
      { id: 'o1', text: 'True', isCorrect: false },
      { id: 'o2', text: 'False', isCorrect: true },
      { id: 'o3', text: '3', isCorrect: false },
      { id: 'o4', text: 'None', isCorrect: false },
    ],
    explanation: 'level >= 4 is False, and True and False evaluates to False.',
    xpReward: 15,
  },
  {
    id: 'op-301',
    minLevel: 3,
    title: 'Range Loop Sum',
    codeSnippet: 'total = 0\nfor i in range(4):\n    total += i\nprint(total)',
    options: [
      { id: 'o1', text: '10', isCorrect: false },
      { id: 'o2', text: '6', isCorrect: true },
      { id: 'o3', text: '4', isCorrect: false },
      { id: 'o4', text: '0', isCorrect: false },
    ],
    explanation: 'range(4) yields 0, 1, 2, 3, and 0 + 1 + 2 + 3 = 6.',
    xpReward: 15,
  },
  {
    id: 'op-302',
    minLevel: 3,
    title: 'Doubling While Loop',
    codeSnippet: 'value = 1\nwhile value < 8:\n    value *= 2\nprint(value)',
    options: [
      { id: 'o1', text: '4', isCorrect: false },
      { id: 'o2', text: '8', isCorrect: true },
      { id: 'o3', text: '16', isCorrect: false },
      { id: 'o4', text: '7', isCorrect: false },
    ],
    explanation: 'value doubles 1 -> 2 -> 4 -> 8; at 8 the condition is False, so 8 prints.',
    xpReward: 15,
  },
  {
    id: 'op-401',
    minLevel: 4,
    title: 'Negative List Indexing',
    codeSnippet: 'items = ["notes", "pen", "ruler"]\nprint(items[-1])',
    options: [
      { id: 'o1', text: 'notes', isCorrect: false },
      { id: 'o2', text: 'ruler', isCorrect: true },
      { id: 'o3', text: 'pen', isCorrect: false },
      { id: 'o4', text: 'IndexError', isCorrect: false },
    ],
    explanation: 'Negative index -1 accesses the last item in a Python list, which is "ruler".',
    xpReward: 15,
  },
  {
    id: 'op-501',
    minLevel: 5,
    title: 'Default Function Argument',
    codeSnippet: 'def repeat(times=2):\n    return "P" * times\n\nprint(repeat() + repeat(3))',
    options: [
      { id: 'o1', text: 'PPPPP', isCorrect: true },
      { id: 'o2', text: 'PPPP', isCorrect: false },
      { id: 'o3', text: 'P6', isCorrect: false },
      { id: 'o4', text: 'Error', isCorrect: false },
    ],
    explanation: 'repeat() produces "PP" and repeat(3) produces "PPP"; joined they equal "PPPPP".',
    xpReward: 15,
  },
  {
    id: 'op-601',
    minLevel: 6,
    title: 'Filtered List Comprehension',
    codeSnippet: 'nums = [1, 2, 3, 4, 5]\nevens = [x for x in nums if x % 2 == 0]\nprint(len(evens))',
    options: [
      { id: 'o1', text: '2', isCorrect: true },
      { id: 'o2', text: '3', isCorrect: false },
      { id: 'o3', text: '5', isCorrect: false },
      { id: 'o4', text: '[2, 4]', isCorrect: false },
    ],
    explanation: 'Only 2 and 4 are even, so len([2, 4]) evaluates to 2.',
    xpReward: 20,
  },
  {
    id: 'op-1001',
    minLevel: 10,
    title: 'Shared Object Reference',
    codeSnippet: 'class Counter:\n    def __init__(self, count):\n        self.count = count\n\nc1 = Counter(100)\nc2 = c1\nc2.count = 50\nprint(c1.count)',
    options: [
      { id: 'o1', text: '50', isCorrect: true },
      { id: 'o2', text: '100', isCorrect: false },
      { id: 'o3', text: 'None', isCorrect: false },
      { id: 'o4', text: 'Error', isCorrect: false },
    ],
    explanation: 'c1 and c2 point to the same instance, so updating c2.count updates c1.count.',
    xpReward: 20,
  },
];

/* ----------------------------------------------------------------------------
   QUESTION BANK 3: SPEED SPRINT
   ---------------------------------------------------------------------------- */
interface SpeedChip {
  id: string;
  token: string;
  label: string;
}

interface SpeedSprintQuestion {
  id: string;
  minLevel: number;
  prompt: string;
  codeTemplate: string;
  correctToken: string;
  chips: SpeedChip[];
}

const SPEED_SPRINT_BANK: SpeedSprintQuestion[] = [
  {
    id: 'sl-101',
    minLevel: 1,
    prompt: 'Output the status message to the console.',
    codeTemplate: '[SLOT]("Status ready")',
    correctToken: 'print',
    chips: [
      { id: 'c1', token: 'print', label: 'print' },
      { id: 'c2', token: 'echo', label: 'echo' },
      { id: 'c3', token: 'input', label: 'input' },
      { id: 'c4', token: 'display', label: 'display' },
    ],
  },
  {
    id: 'sl-102',
    minLevel: 1,
    prompt: 'Assign the value 100 to the points variable.',
    codeTemplate: 'points [SLOT] 100',
    correctToken: '=',
    chips: [
      { id: 'c1', token: '=', label: 'assign (=)' },
      { id: 'c2', token: '==', label: 'equal (==)' },
      { id: 'c3', token: ':', label: 'colon (:)' },
      { id: 'c4', token: '->', label: 'arrow (->)' },
    ],
  },
  {
    id: 'sl-103',
    minLevel: 1,
    prompt: 'Mark this line as a Python comment.',
    codeTemplate: '[SLOT] skip empty entries during export',
    correctToken: '#',
    chips: [
      { id: 'c1', token: '#', label: 'hash (#)' },
      { id: 'c2', token: '//', label: 'slash (//)' },
      { id: 'c3', token: '--', label: 'dash (--)' },
      { id: 'c4', token: '/*', label: 'block (/*)' },
    ],
  },
  {
    id: 'sl-201',
    minLevel: 2,
    prompt: 'Check if plan matches "PRO".',
    codeTemplate: 'if plan [SLOT] "PRO":',
    correctToken: '==',
    chips: [
      { id: 'c1', token: '==', label: 'equals (==)' },
      { id: 'c2', token: '=', label: 'assign (=)' },
      { id: 'c3', token: ':=', label: 'walrus (:=)' },
      { id: 'c4', token: 'equals', label: 'equals' },
    ],
  },
  {
    id: 'sl-202',
    minLevel: 2,
    prompt: 'Require both checks to evaluate to True.',
    codeTemplate: 'if is_active [SLOT] level >= 4:',
    correctToken: 'and',
    chips: [
      { id: 'c1', token: 'and', label: 'and' },
      { id: 'c2', token: '&&', label: '&&' },
      { id: 'c3', token: 'or', label: 'or' },
      { id: 'c4', token: 'with', label: 'with' },
    ],
  },
  {
    id: 'sl-203',
    minLevel: 2,
    prompt: 'Check a fallback condition when the first if fails.',
    codeTemplate: '[SLOT] score >= 50:',
    correctToken: 'elif',
    chips: [
      { id: 'c1', token: 'elif', label: 'elif' },
      { id: 'c2', token: 'elseif', label: 'elseif' },
      { id: 'c3', token: 'else if', label: 'else if' },
      { id: 'c4', token: 'otherwise', label: 'otherwise' },
    ],
  },
  {
    id: 'sl-301',
    minLevel: 3,
    prompt: 'Loop over every item inside the tasks list.',
    codeTemplate: 'for item [SLOT] tasks:',
    correctToken: 'in',
    chips: [
      { id: 'c1', token: 'in', label: 'in' },
      { id: 'c2', token: 'of', label: 'of' },
      { id: 'c3', token: 'from', label: 'from' },
      { id: 'c4', token: 'inside', label: 'inside' },
    ],
  },
  {
    id: 'sl-302',
    minLevel: 3,
    prompt: 'Repeat the block while retries remain above 0.',
    codeTemplate: '[SLOT] retries > 0:',
    correctToken: 'while',
    chips: [
      { id: 'c1', token: 'while', label: 'while' },
      { id: 'c2', token: 'loop', label: 'loop' },
      { id: 'c3', token: 'until', label: 'until' },
      { id: 'c4', token: 'repeat', label: 'repeat' },
    ],
  },
  {
    id: 'sl-401',
    minLevel: 4,
    prompt: 'Add a new tag to the end of the tags list.',
    codeTemplate: 'tags.[SLOT]("featured")',
    correctToken: 'append',
    chips: [
      { id: 'c1', token: 'append', label: 'append' },
      { id: 'c2', token: 'push', label: 'push' },
      { id: 'c3', token: 'add', label: 'add' },
      { id: 'c4', token: 'insertEnd', label: 'insertEnd' },
    ],
  },
  {
    id: 'sl-501',
    minLevel: 5,
    prompt: 'Declare a reusable helper function.',
    codeTemplate: '[SLOT] calc_total(price, tax):',
    correctToken: 'def',
    chips: [
      { id: 'c1', token: 'def', label: 'def' },
      { id: 'c2', token: 'function', label: 'function' },
      { id: 'c3', token: 'fn', label: 'fn' },
      { id: 'c4', token: 'sub', label: 'sub' },
    ],
  },
  {
    id: 'sl-502',
    minLevel: 5,
    prompt: 'Send the computed result back to the caller.',
    codeTemplate: '    [SLOT] price + tax',
    correctToken: 'return',
    chips: [
      { id: 'c1', token: 'return', label: 'return' },
      { id: 'c2', token: 'yield', label: 'yield' },
      { id: 'c3', token: 'send', label: 'send' },
      { id: 'c4', token: 'output', label: 'output' },
    ],
  },
  {
    id: 'sl-1001',
    minLevel: 10,
    prompt: 'Define a UserProfile class blueprint.',
    codeTemplate: '[SLOT] UserProfile:',
    correctToken: 'class',
    chips: [
      { id: 'c1', token: 'class', label: 'class' },
      { id: 'c2', token: 'struct', label: 'struct' },
      { id: 'c3', token: 'object', label: 'object' },
      { id: 'c4', token: 'type', label: 'type' },
    ],
  },
];

/* ----------------------------------------------------------------------------
   COMPONENT
   ---------------------------------------------------------------------------- */
export interface PracticeDashboardProps {
  unlockedLevel: number;
  onAwardXp: (amount: number) => void;
  onBackToLearn?: () => void;
}

type DrillMode = 'hub' | 'bughunt' | 'output' | 'speedloops';

export const PracticeDashboard: React.FC<PracticeDashboardProps> = ({
  unlockedLevel,
  onAwardXp,
  onBackToLearn,
}) => {
  const [activeDrill, setActiveDrill] = useState<DrillMode>('hub');
  const [shuffleRunId, setShuffleRunId] = useState(0);
  const safeLevel = Math.max(1, unlockedLevel || 1);

  const availableBugHunts = useMemo(() => {
    const filtered = BUG_HUNT_BANK.filter((q) => q.minLevel <= safeLevel);
    const list = filtered.length > 0 ? filtered : BUG_HUNT_BANK.slice(0, 3);
    return shuffleArray(list).map((q) => ({
      ...q,
      fixes: shuffleArray(q.fixes),
    }));
  }, [safeLevel, shuffleRunId]);

  const availableOutputs = useMemo(() => {
    const filtered = OUTPUT_TRACE_BANK.filter((q) => q.minLevel <= safeLevel);
    const list = filtered.length > 0 ? filtered : OUTPUT_TRACE_BANK.slice(0, 3);
    return shuffleArray(list).map((q) => ({
      ...q,
      options: shuffleArray(q.options),
    }));
  }, [safeLevel, shuffleRunId]);

  const availableSpeedSprints = useMemo(() => {
    const filtered = SPEED_SPRINT_BANK.filter((q) => q.minLevel <= safeLevel);
    const list = filtered.length > 0 ? filtered : SPEED_SPRINT_BANK.slice(0, 4);
    return shuffleArray(list).map((q) => ({
      ...q,
      chips: shuffleArray(q.chips),
    }));
  }, [safeLevel, shuffleRunId]);

  // Track pending timeouts so rapid tab switches never leak state updates
  const pendingTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const scheduleTimeout = (fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      pendingTimeoutsRef.current = pendingTimeoutsRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    pendingTimeoutsRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      pendingTimeoutsRef.current.forEach((id) => clearTimeout(id));
      pendingTimeoutsRef.current = [];
    };
  }, []);

  // Bug Hunt state
  const [bugIndex, setBugIndex] = useState(0);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [bugFeedback, setBugFeedback] = useState<'correct' | 'wrong' | null>(null);
  const currentBug = availableBugHunts[bugIndex % availableBugHunts.length];

  const handleSelectFix = (fix: BugFixOption) => {
    if (bugFeedback === 'correct') return;
    setSelectedFixId(fix.id);

    if (fix.isCorrect) {
      setBugFeedback('correct');
      playSuccess();
      onAwardXp(currentBug.xpReward);
      scheduleTimeout(() => {
        setBugIndex((prev) => (prev + 1) % availableBugHunts.length);
        setSelectedFixId(null);
        setBugFeedback(null);
      }, 1300);
    } else {
      setBugFeedback('wrong');
      playError();
      scheduleTimeout(() => {
        setBugFeedback(null);
      }, 850);
    }
  };

  // Output Trace state
  const [outputIndex, setOutputIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [outputFeedback, setOutputFeedback] = useState<'correct' | 'wrong' | null>(null);
  const currentOutput = availableOutputs[outputIndex % availableOutputs.length];

  const handleSelectOutput = (option: OutputTraceOption) => {
    if (outputFeedback === 'correct') return;
    setSelectedOptionId(option.id);

    if (option.isCorrect) {
      setOutputFeedback('correct');
      playSuccess();
      onAwardXp(currentOutput.xpReward);
      scheduleTimeout(() => {
        setOutputIndex((prev) => (prev + 1) % availableOutputs.length);
        setSelectedOptionId(null);
        setOutputFeedback(null);
      }, 1300);
    } else {
      setOutputFeedback('wrong');
      playError();
      scheduleTimeout(() => {
        setOutputFeedback(null);
      }, 850);
    }
  };

  // Speed Sprint state
  const [timeLeft, setTimeLeft] = useState(60);
  const [isSpeedRunning, setIsSpeedRunning] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [speedScore, setSpeedScore] = useState(0);
  const [isSpeedFinished, setIsSpeedFinished] = useState(false);
  const [speedMistake, setSpeedMistake] = useState(false);
  const [speedSuccessPulse, setSpeedSuccessPulse] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentSpeed = availableSpeedSprints[speedIndex % availableSpeedSprints.length];

  const startSpeedSprint = () => {
    setShuffleRunId((n) => n + 1);
    setTimeLeft(60);
    setSpeedScore(0);
    setSpeedIndex(0);
    setIsSpeedFinished(false);
    setIsSpeedRunning(true);
    playUiTick();
  };

  useEffect(() => {
    if (activeDrill === 'speedloops' && isSpeedRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            setIsSpeedRunning(false);
            setIsSpeedFinished(true);
            playError();
            return 0;
          }
          if (prev <= 11) {
            playUiTick();
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeDrill, isSpeedRunning]);

  const handleSpeedChipClick = (chip: SpeedChip) => {
    if (!isSpeedRunning || isSpeedFinished) return;

    if (chip.token === currentSpeed.correctToken) {
      playSuccess();
      onAwardXp(10);
      setSpeedSuccessPulse(true);
      setSpeedScore((s) => s + 1);
      setSpeedIndex((idx) => idx + 1);
      scheduleTimeout(() => setSpeedSuccessPulse(false), 300);
    } else {
      playError();
      setSpeedMistake(true);
      scheduleTimeout(() => setSpeedMistake(false), 450);
    }
  };

  /* --------------------------------------------------------------------------
     RENDER 1: DRILL SELECTION OVERVIEW
     -------------------------------------------------------------------------- */
  if (activeDrill === 'hub') {
    const levelLabel = String(safeLevel).padStart(2, '0');

    return (
      <div className="flex-1 w-full max-w-5xl mx-auto space-y-6 animate-fade-in-up">
        {/* Header Card */}
        <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-3xl p-6 shadow-sm transition-all duration-200 ease-out flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 border border-orange-200 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
              <span>PRACTICE ARENA • LEVEL {levelLabel} UNLOCKED</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917] tracking-tight">
              Daily Practice
            </h1>
            <p className="text-xs sm:text-sm font-medium text-stone-600 max-w-2xl leading-relaxed">
              Focused, high-retention drills tailored to your current World progress. Build lasting
              Python instincts without compiler friction.
            </p>
          </div>

          {onBackToLearn && (
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onBackToLearn();
              }}
              className="self-start sm:self-auto px-4 py-2.5 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-2 cursor-pointer shrink-0 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4 text-[#F97316]" />
              <span>Back to Worlds</span>
            </button>
          )}
        </div>

        {/* 3 Drill Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Bug Hunt */}
          <div
            onClick={() => {
              playUiTick();
              setShuffleRunId((n) => n + 1);
              setBugIndex(0);
              setActiveDrill('bughunt');
              setSelectedFixId(null);
              setBugFeedback(null);
            }}
            style={{ animationDelay: '40ms' }}
            className="animate-fade-in-up group bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-5 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-orange-300 hover:border-b-orange-400 hover:shadow-md flex flex-col justify-between cursor-pointer select-none"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 border-2 border-orange-200/80 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                  <Bug className="w-6 h-6 text-[#F97316]" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
                  BUG FIX
                </span>
              </div>

              <h2 className="text-lg font-black text-[#1C1917] group-hover:text-[#F97316] transition-colors">
                Bug Hunt
              </h2>
              <p className="text-xs font-medium text-stone-600 mt-1.5 leading-relaxed">
                Spot subtle flaws in real Python snippets and select the clean fix.
              </p>

              <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between text-[11px] font-mono font-bold text-stone-500">
                <span>{availableBugHunts.length} challenges</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#F97316] border border-orange-200/80">
                  +15 XP / solve
                </span>
              </div>
            </div>

            <button
              type="button"
              className="mt-5 w-full py-2.5 bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs border-2 border-orange-600 border-b-4 border-b-orange-700 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Bug Hunt</span>
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>

          {/* Card 2: Output Trace */}
          <div
            onClick={() => {
              playUiTick();
              setShuffleRunId((n) => n + 1);
              setOutputIndex(0);
              setActiveDrill('output');
              setSelectedOptionId(null);
              setOutputFeedback(null);
            }}
            style={{ animationDelay: '90ms' }}
            className="animate-fade-in-up group bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-5 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-orange-300 hover:border-b-orange-400 hover:shadow-md flex flex-col justify-between cursor-pointer select-none"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 border-2 border-orange-200/80 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                  <Terminal className="w-6 h-6 text-[#F97316]" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
                  OUTPUT TRACE
                </span>
              </div>

              <h2 className="text-lg font-black text-[#1C1917] group-hover:text-[#F97316] transition-colors">
                Output Trace
              </h2>
              <p className="text-xs font-medium text-stone-600 mt-1.5 leading-relaxed">
                Read clean Python logic and predict the exact console output.
              </p>

              <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between text-[11px] font-mono font-bold text-stone-500">
                <span>{availableOutputs.length} exercises</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#F97316] border border-orange-200/80">
                  +15 XP / solve
                </span>
              </div>
            </div>

            <button
              type="button"
              className="mt-5 w-full py-2.5 bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs border-2 border-orange-600 border-b-4 border-b-orange-700 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Output Trace</span>
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>

          {/* Card 3: Speed Sprint */}
          <div
            onClick={() => {
              playUiTick();
              setActiveDrill('speedloops');
              startSpeedSprint();
            }}
            style={{ animationDelay: '140ms' }}
            className="animate-fade-in-up group bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-5 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-orange-300 hover:border-b-orange-400 hover:shadow-md flex flex-col justify-between cursor-pointer select-none"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 border-2 border-orange-200/80 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                  <Zap className="w-6 h-6 text-[#F97316] fill-current" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
                  60S SPRINT
                </span>
              </div>

              <h2 className="text-lg font-black text-[#1C1917] group-hover:text-[#F97316] transition-colors">
                Speed Sprint
              </h2>
              <p className="text-xs font-medium text-stone-600 mt-1.5 leading-relaxed">
                60 seconds on the clock. Rapid-fire syntax recall across your unlocked Worlds.
              </p>

              <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between text-[11px] font-mono font-bold text-stone-500">
                <span>{availableSpeedSprints.length} prompts</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#F97316] border border-orange-200/80">
                  +10 XP / solve
                </span>
              </div>
            </div>

            <button
              type="button"
              className="mt-5 w-full py-2.5 bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs border-2 border-orange-600 border-b-4 border-b-orange-700 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start 60s Sprint</span>
              <Zap className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
     RENDER 2: BUG HUNT GAMEPLAY
     -------------------------------------------------------------------------- */
  if (activeDrill === 'bughunt') {
    return (
      <div className="flex-1 w-full max-w-5xl mx-auto space-y-5 animate-fade-in-up">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playUiTick();
                setActiveDrill('hub');
              }}
              className="px-3.5 py-2 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#F97316]" />
              <span>All Drills</span>
            </button>

            <div className="px-3 py-1.5 rounded-full bg-[#FFFDF7] border-2 border-stone-200 text-xs font-mono font-bold text-[#1C1917] shadow-sm">
              Question {bugIndex + 1} of {availableBugHunts.length}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#1C1917] text-[#FFFDF7] font-mono text-[11px] font-bold">
              BUG HUNT • LEVEL {String(currentBug.minLevel).padStart(2, '0')}
            </span>
            <span className="px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 border border-orange-200 font-mono text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
              +{currentBug.xpReward} XP
            </span>
          </div>
        </div>

        {/* Tactile Prompt Card */}
        <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-5 shadow-sm flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border-2 border-orange-200 flex items-center justify-center shrink-0">
            <Bug className="w-5 h-5 text-[#F97316]" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#1C1917] leading-tight">{currentBug.title}</h2>
            <p className="text-xs sm:text-sm font-medium text-stone-600 mt-1">{currentBug.scenario}</p>
          </div>
        </div>

        {/* Charcoal Terminal Window */}
        <div className="bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-800 border-b-4 border-b-black rounded-2xl overflow-hidden font-mono text-xs sm:text-sm shadow-md">
          <div className="px-4 py-2.5 bg-stone-950/70 border-b border-stone-800 flex items-center justify-between select-none">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-bold text-stone-300 leading-none">bug_hunt.py</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 leading-none">
              Issue on Line {currentBug.bugLine}
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-1 text-stone-200 overflow-x-auto leading-relaxed">
            {currentBug.codeSnippet.split('\n').map((line, i) => {
              const lineNum = i + 1;
              const isBugLine = lineNum === currentBug.bugLine;
              return (
                <div
                  key={i}
                  className={`flex items-start gap-4 px-2.5 py-1 rounded-lg transition-colors ${
                    isBugLine ? 'bg-rose-950/50 border-l-4 border-rose-500' : ''
                  }`}
                >
                  <span className="text-stone-500 select-none text-xs w-5 text-right">{lineNum}</span>
                  <span
                    className={
                      isBugLine
                        ? 'text-orange-300 font-bold'
                        : line.startsWith('#')
                        ? 'text-stone-400 italic'
                        : 'text-emerald-400'
                    }
                  >
                    {line}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Charcoal Playable Fix Chips */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-stone-600">
              Select the Clean Fix
            </h3>
            <span className="text-[11px] font-medium text-stone-500">Click an option below</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {currentBug.fixes.map((fix) => {
              const isSelected = selectedFixId === fix.id;
              const isCorrect = fix.isCorrect;

              let chipTone =
                'border-stone-700 border-b-black hover:-translate-y-0.5 hover:border-orange-500 active:translate-y-0.5 active:border-b-2';
              if (isSelected && bugFeedback === 'correct' && isCorrect) {
                chipTone =
                  'border-emerald-500 border-b-emerald-700 ring-2 ring-emerald-500/40 bg-[#132219] scale-[1.01]';
              } else if (isSelected && bugFeedback === 'wrong' && !isCorrect) {
                chipTone =
                  'border-rose-500 border-b-rose-700 ring-2 ring-rose-500/40 bg-[#251519] animate-shake';
              }

              return (
                <button
                  key={fix.id}
                  type="button"
                  onClick={() => handleSelectFix(fix)}
                  className={`bg-[#1C1917] text-[#FFFDF7] border-2 border-b-4 rounded-xl p-4 text-left transition-all duration-150 ease-out cursor-pointer flex flex-col justify-between shadow-sm group ${chipTone}`}
                >
                  <div className="w-full space-y-2">
                    <div className="text-[11px] font-semibold text-stone-300 group-hover:text-orange-400 transition-colors">
                      {fix.label}
                    </div>
                    <code className="block font-mono text-xs font-bold bg-stone-900/95 text-emerald-400 px-3 py-2 rounded-lg border border-stone-800 overflow-x-auto whitespace-nowrap">
                      {fix.code}
                    </code>
                  </div>

                  {isSelected && bugFeedback === 'correct' && (
                    <div className="mt-3 pt-2.5 border-t border-emerald-800/60 flex items-start gap-1.5 text-xs text-emerald-300 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{fix.explanation}</span>
                    </div>
                  )}

                  {isSelected && bugFeedback === 'wrong' && (
                    <div className="mt-3 pt-2.5 border-t border-rose-800/60 flex items-start gap-1.5 text-xs text-rose-300 font-medium">
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>Not quite — check line {currentBug.bugLine} and try another fix.</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
     RENDER 3: OUTPUT TRACE GAMEPLAY
     -------------------------------------------------------------------------- */
  if (activeDrill === 'output') {
    return (
      <div className="flex-1 w-full max-w-5xl mx-auto space-y-5 animate-fade-in-up">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playUiTick();
                setActiveDrill('hub');
              }}
              className="px-3.5 py-2 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#F97316]" />
              <span>All Drills</span>
            </button>

            <div className="px-3 py-1.5 rounded-full bg-[#FFFDF7] border-2 border-stone-200 text-xs font-mono font-bold text-[#1C1917] shadow-sm">
              Question {outputIndex + 1} of {availableOutputs.length}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#1C1917] text-[#FFFDF7] font-mono text-[11px] font-bold">
              OUTPUT TRACE • LEVEL {String(currentOutput.minLevel).padStart(2, '0')}
            </span>
            <span className="px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 border border-orange-200 font-mono text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
              +{currentOutput.xpReward} XP
            </span>
          </div>
        </div>

        {/* Prompt Card */}
        <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-5 shadow-sm flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border-2 border-orange-200 flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5 text-[#F97316]" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#1C1917] leading-tight">{currentOutput.title}</h2>
            <p className="text-xs sm:text-sm font-medium text-stone-600 mt-1">
              Read this Python snippet carefully and predict the exact console output.
            </p>
          </div>
        </div>

        {/* Charcoal Terminal Window */}
        <div className="bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-800 border-b-4 border-b-black rounded-2xl overflow-hidden font-mono text-xs sm:text-sm shadow-md">
          <div className="px-4 py-2.5 bg-stone-950/70 border-b border-stone-800 flex items-center justify-between select-none">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-bold text-stone-300 leading-none">trace.py</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-stone-800 text-emerald-400 border border-stone-700 leading-none">
              Python 3.12
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-1 text-stone-200 overflow-x-auto leading-relaxed">
            {currentOutput.codeSnippet.split('\n').map((line, i) => (
              <div key={i} className="flex items-start gap-4 px-2.5 py-0.5">
                <span className="text-stone-500 select-none text-xs w-5 text-right">{i + 1}</span>
                <span className="text-emerald-400 font-bold">{line}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Answer Options */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-stone-600">
              Select Console Output
            </h3>
            <span className="text-[11px] font-medium text-stone-500">Pick the matching output</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentOutput.options.map((option) => {
              const isSelected = selectedOptionId === option.id;
              const isCorrect = option.isCorrect;

              let chipTone =
                'border-stone-700 border-b-black hover:-translate-y-0.5 hover:border-orange-500 active:translate-y-0.5 active:border-b-2';
              if (isSelected && outputFeedback === 'correct' && isCorrect) {
                chipTone =
                  'border-emerald-500 border-b-emerald-700 ring-2 ring-emerald-500/40 bg-[#132219] scale-[1.01]';
              } else if (isSelected && outputFeedback === 'wrong' && !isCorrect) {
                chipTone =
                  'border-rose-500 border-b-rose-700 ring-2 ring-rose-500/40 bg-[#251519] animate-shake';
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectOutput(option)}
                  className={`bg-[#1C1917] text-[#FFFDF7] border-2 border-b-4 rounded-xl p-4 font-mono text-left transition-all duration-150 ease-out cursor-pointer flex items-center justify-between shadow-sm ${chipTone}`}
                >
                  <span className="text-sm font-bold text-emerald-400">{option.text}</span>
                  {isSelected && outputFeedback === 'correct' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {isSelected && outputFeedback === 'wrong' && (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {outputFeedback === 'correct' && (
            <div className="animate-fade-in-up p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{currentOutput.explanation}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
     RENDER 4: SPEED SPRINT GAMEPLAY
     -------------------------------------------------------------------------- */
  return (
    <div className="flex-1 w-full max-w-5xl mx-auto space-y-5 animate-fade-in-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playUiTick();
              setIsSpeedRunning(false);
              setActiveDrill('hub');
            }}
            className="px-3.5 py-2 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F97316]" />
            <span>All Drills</span>
          </button>

          <span className="px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FFFDF7] font-mono text-[11px] font-bold">
            SPEED SPRINT • 60S
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`px-4 py-1.5 rounded-full border-2 font-mono font-bold text-sm flex items-center gap-2 shadow-sm transition-colors ${
              timeLeft <= 10
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-[#FFFDF7] border-stone-200 text-[#1C1917]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#F97316]" />
            <span>00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
          </div>

          <div
            className={`px-3.5 py-1.5 rounded-full bg-[#FFFDF7] border-2 border-stone-200 text-xs font-mono font-bold text-[#1C1917] flex items-center gap-1.5 shadow-sm transition-transform duration-150 ${
              speedSuccessPulse ? 'scale-105 border-emerald-400' : ''
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            <span>{speedScore} Solved</span>
          </div>
        </div>
      </div>

      {isSpeedFinished ? (
        <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-3xl p-8 shadow-sm text-center space-y-4 animate-fade-in-up">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F97316] text-white flex items-center justify-center border-2 border-orange-600 border-b-4 border-b-orange-700 shadow-sm">
            <Award className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#1C1917]">Sprint Complete!</h2>

          <p className="text-sm font-medium text-stone-600 max-w-md mx-auto leading-relaxed">
            You completed {speedScore} Python prompts in 60 seconds and earned +{speedScore * 10} XP.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startSpeedSprint}
              className="px-6 py-2.5 bg-[#F97316] hover:bg-orange-500 text-white font-semibold text-xs sm:text-sm border-2 border-orange-600 border-b-4 border-b-orange-700 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Sprint Again</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playUiTick();
                setActiveDrill('hub');
              }}
              className="px-6 py-2.5 bg-[#FFFDF7] hover:bg-orange-50/60 text-[#1C1917] font-medium text-xs sm:text-sm border-2 border-stone-200 border-b-4 border-b-stone-300 rounded-xl transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 cursor-pointer shadow-sm"
            >
              <span>All Drills</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Prompt Card */}
          <div className="bg-[#FFFDF7] border-2 border-stone-200/90 border-b-4 border-b-stone-300/90 rounded-2xl p-4 shadow-sm flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border-2 border-orange-200 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-[#F97316]" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-[#1C1917]">{currentSpeed.prompt}</span>
          </div>

          {/* Code Block */}
          <div
            className={`bg-[#1C1917] text-[#FFFDF7] border-2 border-b-4 rounded-2xl overflow-hidden font-mono text-sm sm:text-base shadow-md transition-all ${
              speedMistake ? 'border-rose-500 border-b-rose-700 animate-shake' : 'border-stone-800 border-b-black'
            }`}
          >
            <div className="px-4 py-2.5 bg-stone-950/70 border-b border-stone-800 flex items-center justify-between select-none">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-bold text-stone-300 leading-none">sprint.py</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Question {(speedIndex % availableSpeedSprints.length) + 1} of {availableSpeedSprints.length}
              </span>
            </div>

            <div className="p-6">
              <div className="text-stone-400 text-xs mb-3"># Fill in the missing token:</div>
              <div className="text-emerald-400 font-bold">
                {currentSpeed.codeTemplate.split('[SLOT]').map((part, idx, arr) => (
                  <React.Fragment key={idx}>
                    <span>{part}</span>
                    {idx < arr.length - 1 && (
                      <span className="inline-block px-3 py-1 mx-1.5 rounded-lg bg-stone-900 border-2 border-[#F97316] text-[#F97316] font-black shadow-[0_0_12px_rgba(249,115,22,0.25)]">
                        ____
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Tactile Charcoal Chips */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono font-bold text-stone-600 uppercase tracking-wider">
                Select Missing Token
              </span>
              <span className="text-[11px] font-medium text-stone-500">Tap to fill blank</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentSpeed.chips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleSpeedChipClick(chip)}
                  className="bg-[#1C1917] text-[#FFFDF7] border-2 border-stone-700 border-b-4 border-b-black rounded-xl p-4 font-mono text-center transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-orange-500 active:translate-y-0.5 active:border-b-2 cursor-pointer shadow-sm group"
                >
                  <div className="text-sm sm:text-base font-bold text-emerald-400 group-hover:text-emerald-300">
                    {chip.token}
                  </div>
                  <div className="text-[10px] text-stone-400 font-medium mt-1">{chip.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PracticeDashboard;
