const { SlackNotifier } = require('./utils/slackNotifier');

/**
 * Custom Playwright Reporter for Slack Notifications
 * Sends test results to Slack via n8n after test execution
 */
class SlackReporter {
    constructor(options = {}) {
        this.notifier = new SlackNotifier();
        this.results = {
            total: 0,
            passed: 0,
            failed: 0,
            skipped: 0,
            duration: 0,
            failedTestDetails: []
        };
        this.startTime = null;
    }

    onBegin(config, suite) {
        this.startTime = Date.now();
        console.log(`Starting test execution with ${suite.allTests().length} tests`);
    }

    onTestEnd(test, result) {
        this.results.total++;
        
        if (result.status === 'passed') {
            this.results.passed++;
        } else if (result.status === 'failed') {
            this.results.failed++;
            this.results.failedTestDetails.push({
                name: test.title,
                error: result.error?.message || 'Unknown error',
                location: `${test.location.file}:${test.location.line}`
            });
        } else if (result.status === 'skipped') {
            this.results.skipped++;
        }
    }

    async onEnd(result) {
        this.results.duration = Date.now() - this.startTime;
        
        console.log('\n='.repeat(50));
        console.log('Test Execution Summary:');
        console.log(`Total: ${this.results.total}`);
        console.log(`Passed: ${this.results.passed}`);
        console.log(`Failed: ${this.results.failed}`);
        console.log(`Skipped: ${this.results.skipped}`);
        console.log(`Duration: ${this.results.duration}ms`);
        console.log('='.repeat(50));

        // Send notification to Slack via n8n
        try {
            await this.notifier.sendTestResults(this.results);
        } catch (error) {
            console.error('Failed to send notification:', error.message);
        }
    }
}

module.exports = SlackReporter;
