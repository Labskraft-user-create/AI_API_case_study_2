const axios = require('axios');

/**
 * Slack Notification Service via n8n
 * Sends test execution results to Slack through n8n webhook
 */
class SlackNotifier {
    constructor() {
        this.n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/test-results';
        this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
        this.enabled = process.env.ENABLE_SLACK_NOTIFICATIONS === 'true';
        this.projectName = process.env.PROJECT_NAME || 'API Testing Project';
        this.environment = process.env.TEST_ENV || 'development';
    }

    /**
     * Send test results to Slack via n8n
     * @param {Object} testResults - Test execution results
     */
    async sendTestResults(testResults) {
        if (!this.enabled) {
            console.log('Slack notifications disabled');
            return;
        }

        try {
            const payload = this.formatPayload(testResults);
            
            // Send to n8n webhook
            if (this.n8nWebhookUrl) {
                await this.sendToN8n(payload);
            }
            
            // Direct Slack webhook fallback
            if (this.slackWebhookUrl && !this.n8nWebhookUrl) {
                await this.sendDirectToSlack(payload);
            }
            
            console.log('✓ Slack notification sent successfully');
        } catch (error) {
            console.error('✗ Failed to send Slack notification:', error.message);
        }
    }

    /**
     * Format test results into notification payload
     * @param {Object} results - Raw test results
     * @returns {Object} Formatted payload
     */
    formatPayload(results) {
        const status = results.failed === 0 ? 'passed' : 'failed';
        const failedTests = results.failedTestDetails 
            ? results.failedTestDetails.map(test => `• ${test.name}: ${test.error}`).join('\n')
            : 'No details available';

        return {
            project: this.projectName,
            status: status,
            total: results.total,
            passed: results.passed,
            failed: results.failed,
            skipped: results.skipped || 0,
            duration: results.duration,
            environment: this.environment,
            timestamp: new Date().toISOString(),
            reportUrl: results.reportUrl || 'http://localhost:9323',
            failedTests: failedTests
        };
    }

    /**
     * Send notification through n8n webhook
     * @param {Object} payload - Notification payload
     */
    async sendToN8n(payload) {
        try {
            const response = await axios.post(this.n8nWebhookUrl, payload, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            
            if (response.status === 200) {
                console.log('Notification sent via n8n webhook');
            }
        } catch (error) {
            throw new Error(`n8n webhook failed: ${error.message}`);
        }
    }

    /**
     * Send notification directly to Slack webhook (fallback)
     * @param {Object} payload - Notification payload
     */
    async sendDirectToSlack(payload) {
        const slackMessage = this.createSlackMessage(payload);
        
        try {
            const response = await axios.post(this.slackWebhookUrl, slackMessage, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            
            if (response.status === 200) {
                console.log('Notification sent directly to Slack');
            }
        } catch (error) {
            throw new Error(`Slack webhook failed: ${error.message}`);
        }
    }

    /**
     * Create formatted Slack message
     * @param {Object} payload - Notification payload
     * @returns {Object} Slack message format
     */
    createSlackMessage(payload) {
        const emoji = payload.status === 'passed' ? ':white_check_mark:' : ':x:';
        const color = payload.status === 'passed' ? '#36a64f' : '#ff0000';

        return {
            attachments: [
                {
                    color: color,
                    title: `${emoji} Test Execution ${payload.status === 'passed' ? 'Passed' : 'Failed'}`,
                    fields: [
                        {
                            title: 'Project',
                            value: payload.project,
                            short: true
                        },
                        {
                            title: 'Environment',
                            value: payload.environment,
                            short: true
                        },
                        {
                            title: 'Total Tests',
                            value: payload.total.toString(),
                            short: true
                        },
                        {
                            title: 'Passed',
                            value: payload.passed.toString(),
                            short: true
                        },
                        {
                            title: 'Failed',
                            value: payload.failed.toString(),
                            short: true
                        },
                        {
                            title: 'Duration',
                            value: `${payload.duration}ms`,
                            short: true
                        }
                    ],
                    footer: 'Playwright Test Results',
                    ts: Math.floor(new Date(payload.timestamp).getTime() / 1000)
                }
            ]
        };

        if (payload.status === 'failed' && payload.failedTests) {
            message.attachments[0].text = `*Failed Tests:*\n${payload.failedTests}`;
        }

        return message;
    }

    /**
     * Send custom message to Slack
     * @param {string} message - Custom message text
     * @param {string} type - Message type (info, success, warning, error)
     */
    async sendCustomMessage(message, type = 'info') {
        if (!this.enabled) return;

        const colorMap = {
            info: '#3498db',
            success: '#36a64f',
            warning: '#f39c12',
            error: '#ff0000'
        };

        const emojiMap = {
            info: ':information_source:',
            success: ':white_check_mark:',
            warning: ':warning:',
            error: ':x:'
        };

        const slackMessage = {
            attachments: [
                {
                    color: colorMap[type],
                    text: `${emojiMap[type]} ${message}`,
                    footer: this.projectName,
                    ts: Math.floor(Date.now() / 1000)
                }
            ]
        };

        try {
            if (this.slackWebhookUrl) {
                await axios.post(this.slackWebhookUrl, slackMessage);
                console.log('Custom message sent to Slack');
            }
        } catch (error) {
            console.error('Failed to send custom message:', error.message);
        }
    }
}

module.exports = { SlackNotifier };
