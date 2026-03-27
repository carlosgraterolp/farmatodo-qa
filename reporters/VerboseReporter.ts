import type {
  Reporter,
  TestCase,
  TestResult,
  TestStep,
  FullResult,
} from '@playwright/test/reporter';

const STEP_CATEGORIES = new Set(['test.step', 'expect']);

const INDENT = '  ';
const CHECK = '✓';
const CROSS = '✗';
const ARROW = '▶';
const DASH = '─';

function ms(startTime: Date, endTime: Date): string {
  return `${endTime.getTime() - startTime.getTime()}ms`;
}

function depth(step: TestStep): number {
  let d = 0;
  let current: TestStep | undefined = step.parent;
  while (current) {
    if (STEP_CATEGORIES.has(current.category)) d++;
    current = current.parent;
  }
  return d;
}

function pad(step: TestStep): string {
  return INDENT.repeat(depth(step) + 1);
}

/**
 * Custom verbose reporter.
 *
 * Surfaces only two step categories:
 *   - test.step  → named actions defined in spec files
 *   - expect     → every assertion call
 *
 * pw:api steps (individual locator interactions) are intentionally
 * excluded — they would produce dozens of lines per test step and
 * obscure rather than clarify the output.
 */
class VerboseReporter implements Reporter {
  private suiteStart!: Date;

  onBegin(_config: unknown, suite: { allTests(): TestCase[] }): void {
    this.suiteStart = new Date();
    const total = suite.allTests().length;
    console.log('');
    console.log(DASH.repeat(50));
    console.log(`  Verbose run — ${total} test${total !== 1 ? 's' : ''}`);
    console.log(DASH.repeat(50));
  }

  onTestBegin(test: TestCase): void {
    console.log('');
    console.log(`${INDENT}TEST  ${test.title}`);
    console.log(`${INDENT}FILE  ${test.location.file.split('/').slice(-3).join('/')}`);
    console.log(`${INDENT}${DASH.repeat(46)}`);
  }

  onStepBegin(_test: TestCase, _result: TestResult, step: TestStep): void {
    if (!STEP_CATEGORIES.has(step.category)) return;
    console.log(`${pad(step)}${ARROW} ${step.title}`);
  }

  onStepEnd(_test: TestCase, _result: TestResult, step: TestStep): void {
    if (!STEP_CATEGORIES.has(step.category)) return;
    const duration = ms(step.startTime, new Date());
    if (step.error) {
      console.log(`${pad(step)}${CROSS} FAILED  ${step.title}  (${duration})`);
      console.log(`${pad(step)}  ${step.error.message?.split('\n')[0] ?? ''}`);
    } else {
      console.log(`${pad(step)}${CHECK} ${step.title}  (${duration})`);
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const status = result.status.toUpperCase();
    const duration = `${result.duration}ms`;
    const symbol = result.status === 'passed' ? CHECK : CROSS;
    console.log('');
    console.log(`${INDENT}${symbol} ${status}  ${test.title}  (${duration})`);
    console.log(`${INDENT}${DASH.repeat(46)}`);

    if (result.status === 'failed' && result.errors.length > 0) {
      for (const error of result.errors) {
        console.log(`${INDENT.repeat(2)}${error.message?.split('\n')[0] ?? ''}`);
      }
    }
  }

  onEnd(result: FullResult): void {
    const duration = `${new Date().getTime() - this.suiteStart.getTime()}ms`;
    console.log('');
    console.log(DASH.repeat(50));
    console.log(`  ${result.status.toUpperCase()}  —  total time: ${duration}`);
    console.log(DASH.repeat(50));
    console.log('');
  }
}

export default VerboseReporter;
