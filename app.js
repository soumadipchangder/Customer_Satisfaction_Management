// Customer Satisfaction Management System JavaScript

class CustomerSatisfactionSystem {
    constructor() {
        this.branchData = {};
        this.searchHistory = [];
        this.weights = {
            feedback: 0.25,
            staff: 0.30,
            product: 0.20,
            overall: 0.25
        };
        this.threshold = 60;

        // Sample data for demonstration
        this.sampleBranchData = {
            "BR001.txt": [
                "78.0 84.0 79.5 85 c98765",
                "65.0 72.0 68.0 70 c98766", 
                "45.0 50.0 48.0 52 c98767",
                "88.0 90.0 85.0 92 c98768",
                "55.0 60.0 58.0 62 c98769",
                "92.0 88.0 90.0 94 c98770",
                "70.0 75.0 72.0 78 c98771"
            ],
            "BR002.txt": [
                "82.0 88.0 80.0 85 c98772",
                "70.0 75.0 72.0 78 c98773",
                "40.0 45.0 42.0 48 c98774",
                "95.0 92.0 90.0 94 c98775",
                "66.0 68.0 65.0 72 c98776",
                "85.0 82.0 88.0 87 c98777"
            ],
            "BR003.txt": [
                "75.0 80.0 77.0 82 c98778",
                "50.0 55.0 52.0 58 c98779",
                "85.0 88.0 83.0 87 c98780",
                "60.0 65.0 62.0 68 c98781",
                "90.0 93.0 88.0 91 c98782",
                "48.0 52.0 49.0 55 c98783"
            ]
        };

        this.sampleFeedbackReport = `Branch: City Mall Feedback Report:
The average satisfaction score was 81, and the resolution rate was 87%. The
highest rating was 95, and the lowest was 60.

Branch: Suburb Plaza Feedback Report:
The average satisfaction score was 78, and the resolution rate was 85%. The
highest rating was 92, and the lowest was 58.

Branch: Downtown Store Feedback Report:
The average satisfaction score was 85, and the resolution rate was 90%. The
highest rating was 98, and the lowest was 65.

Annual Summary:
The overall satisfaction rate across all branches was 83%.
The branch with the best customer rating was City Mall. The branch with the highest
improvement was Suburb Plaza with a 7% gain.

Customer Comments Summary:
Most customers appreciated the improved service quality and staff courtesy.
However, some customers mentioned that product availability could be better.
The feedback indicates that customer service training has been effective.`;

        this.init();
    }

    init() {
        this.setupTabs();
        this.setupFileUpload();
        this.setupTask1();
        this.setupTask2();
    }

    setupTabs() {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');

                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));

                button.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
            });
        });
    }

    setupFileUpload() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        uploadArea.addEventListener('click', () => fileInput.click());

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        });

        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
    }

    setupTask1() {
        document.getElementById('loadSampleData').addEventListener('click', () => {
            this.loadSampleBranchData();
        });
    }

    setupTask2() {
        const keywordInput = document.getElementById('keywordInput');
        const searchButton = document.getElementById('searchButton');
        const clearHistoryButton = document.getElementById('clearHistory');

        searchButton.addEventListener('click', () => {
            const keyword = keywordInput.value.trim();
            if (keyword) {
                this.searchKeyword(keyword);
                keywordInput.value = '';
            }
        });

        keywordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const keyword = keywordInput.value.trim();
                if (keyword) {
                    this.searchKeyword(keyword);
                    keywordInput.value = '';
                }
            }
        });

        clearHistoryButton.addEventListener('click', () => {
            this.clearSearchHistory();
        });

        document.getElementById('loadSampleFeedback').addEventListener('click', () => {
            document.getElementById('feedbackText').value = this.sampleFeedbackReport;
        });
    }

    async handleFiles(files) {
        this.branchData = {};

        for (let file of files) {
            if (file.name.match(/^BR\d+\.txt$/i)) {
                try {
                    const content = await this.readFile(file);
                    this.branchData[file.name] = content.split('\n').filter(line => line.trim());
                } catch (error) {
                    console.error(`Error reading ${file.name}:`, error);
                }
            }
        }

        if (Object.keys(this.branchData).length > 0) {
            this.processBranchData();
        } else {
            this.showError('No valid branch files found. Please upload files named BR001.txt, BR002.txt, etc.');
        }
    }

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    loadSampleBranchData() {
        this.branchData = { ...this.sampleBranchData };
        this.processBranchData();
    }

    calculateWeightedScore(feedback, staff, product, overall) {
        return (feedback * this.weights.feedback) + 
               (staff * this.weights.staff) + 
               (product * this.weights.product) + 
               (overall * this.weights.overall);
    }

    processBranchData() {
        const results = {};
        let totalCustomers = 0;
        let totalLowSatisfaction = 0;

        for (const [filename, lines] of Object.entries(this.branchData)) {
            const branchCode = filename.replace('.txt', '');
            const branchResult = this.processBranchFile(lines);
            results[branchCode] = branchResult;
            totalCustomers += branchResult.customerCount;
            totalLowSatisfaction += branchResult.lowSatisfactionCustomers.length;
        }

        this.displayResults(results, totalCustomers, totalLowSatisfaction);
    }

    processBranchFile(lines) {
        const scores = {
            feedback: [],
            staff: [],
            product: [],
            overall: []
        };
        const lowSatisfactionCustomers = [];
        let validLines = 0;

        for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            const parts = trimmedLine.split(/\s+/);
            if (parts.length >= 5) {
                try {
                    const feedback = parseFloat(parts[0]);
                    const staff = parseFloat(parts[1]);
                    const product = parseFloat(parts[2]);
                    const overall = parseFloat(parts[3]);
                    const customerId = parts[4];

                    scores.feedback.push(feedback);
                    scores.staff.push(staff);
                    scores.product.push(product);
                    scores.overall.push(overall);

                    const totalScore = this.calculateWeightedScore(feedback, staff, product, overall);
                    if (totalScore < this.threshold) {
                        lowSatisfactionCustomers.push({
                            id: customerId,
                            score: totalScore
                        });
                    }

                    validLines++;
                } catch (error) {
                    console.warn(`Invalid data in line: ${trimmedLine}`);
                }
            }
        }

        const averages = {
            feedback: scores.feedback.length > 0 ? scores.feedback.reduce((a, b) => a + b, 0) / scores.feedback.length : 0,
            staff: scores.staff.length > 0 ? scores.staff.reduce((a, b) => a + b, 0) / scores.staff.length : 0,
            product: scores.product.length > 0 ? scores.product.reduce((a, b) => a + b, 0) / scores.product.length : 0,
            overall: scores.overall.length > 0 ? scores.overall.reduce((a, b) => a + b, 0) / scores.overall.length : 0
        };

        const weightedAverage = this.calculateWeightedScore(
            averages.feedback, averages.staff, averages.product, averages.overall
        );

        return {
            averages,
            weightedAverage,
            lowSatisfactionCustomers,
            customerCount: validLines
        };
    }

    displayResults(results, totalCustomers, totalLowSatisfaction) {
        const summaryElement = document.getElementById('branchSummary');
        const detailsElement = document.getElementById('branchDetails');

        const satisfactionRate = totalCustomers > 0 ? ((totalCustomers - totalLowSatisfaction) / totalCustomers * 100).toFixed(1) : 0;
        summaryElement.innerHTML = `
            <h4>Overall Summary</h4>
            <div class="averages-grid">
                <div class="average-item">
                    <div class="label">Total Branches</div>
                    <div class="value">${Object.keys(results).length}</div>
                </div>
                <div class="average-item">
                    <div class="label">Total Customers</div>
                    <div class="value">${totalCustomers}</div>
                </div>
                <div class="average-item">
                    <div class="label">Low Satisfaction</div>
                    <div class="value">${totalLowSatisfaction}</div>
                </div>
                <div class="average-item">
                    <div class="label">Satisfaction Rate</div>
                    <div class="value">${satisfactionRate}%</div>
                </div>
            </div>
        `;

        detailsElement.innerHTML = '';

        for (const [branchCode, result] of Object.entries(results)) {
            const branchCard = document.createElement('div');
            branchCard.className = 'branch-card';

            branchCard.innerHTML = `
                <h4>Branch: ${branchCode}</h4>
                <div class="averages-grid">
                    <div class="average-item">
                        <div class="label">Feedback (25%)</div>
                        <div class="value">${result.averages.feedback.toFixed(2)}</div>
                    </div>
                    <div class="average-item">
                        <div class="label">Staff Courtesy (30%)</div>
                        <div class="value">${result.averages.staff.toFixed(2)}</div>
                    </div>
                    <div class="average-item">
                        <div class="label">Product Availability (20%)</div>
                        <div class="value">${result.averages.product.toFixed(2)}</div>
                    </div>
                    <div class="average-item">
                        <div class="label">Overall Satisfaction (25%)</div>
                        <div class="value">${result.averages.overall.toFixed(2)}</div>
                    </div>
                </div>
                <div style="text-align: center; margin: 1rem 0; padding: 1rem; background: var(--gray-50); border-radius: var(--radius-sm);">
                    <div class="label">Weighted Overall Average</div>
                    <div class="value" style="font-size: 1.75rem; color: var(--primary-color);">${result.weightedAverage.toFixed(2)}/100</div>
                </div>
                ${result.lowSatisfactionCustomers.length > 0 ? `
                    <div class="low-satisfaction">
                        <strong>Low Satisfaction Customers (${result.lowSatisfactionCustomers.length}):</strong>
                        <div style="margin-top: 0.5rem;">
                            ${result.lowSatisfactionCustomers.map(customer => 
                                `<span style="display: inline-block; margin: 0.25rem; padding: 0.25rem 0.5rem; background: white; border-radius: 0.25rem;">${customer.id} (${customer.score.toFixed(1)})</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                <div class="download-section">
                    <button class="btn btn--secondary" onclick="app.downloadAverageReport('${branchCode}', ${JSON.stringify(result).replace(/"/g, '&quot;')})">
                        Download Average Report
                    </button>
                    <button class="btn btn--secondary" onclick="app.downloadLowSatisfactionReport('${branchCode}', ${JSON.stringify(result.lowSatisfactionCustomers).replace(/"/g, '&quot;')})">
                        Download Low Satisfaction Report
                    </button>
                </div>
            `;

            detailsElement.appendChild(branchCard);
        }
    }

    downloadAverageReport(branchCode, result) {
        const content = `Branch: ${branchCode} - Average Scores
========================================
Feedback Score (25%): ${result.averages.feedback.toFixed(2)}
Staff Courtesy Score (30%): ${result.averages.staff.toFixed(2)}
Product Availability Review (20%): ${result.averages.product.toFixed(2)}
Overall Satisfaction Rating (25%): ${result.averages.overall.toFixed(2)}

Weighted Overall Average: ${result.weightedAverage.toFixed(2)}/100
Total Customers Analyzed: ${result.customerCount}
Generated: ${new Date().toLocaleString()}`;

        this.downloadFile(`${branchCode}_avg.txt`, content);
    }

    downloadLowSatisfactionReport(branchCode, lowSatisfactionCustomers) {
        let content = `Branch: ${branchCode} - Low Satisfaction Customers
==================================================
Satisfaction Threshold: ${this.threshold}/100
Total customers below threshold: ${lowSatisfactionCustomers.length}

Customer IDs:
--------------------
`;

        if (lowSatisfactionCustomers.length > 0) {
            lowSatisfactionCustomers.forEach((customer, index) => {
                content += `${(index + 1).toString().padStart(2, ' ')}. ${customer.id} (Score: ${customer.score.toFixed(1)})\n`;
            });
        } else {
            content += 'No customers below satisfaction threshold.\n';
        }

        content += `\nGenerated: ${new Date().toLocaleString()}`;

        this.downloadFile(`${branchCode}_low_satisfaction.txt`, content);
    }

    downloadFile(filename, content) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    searchKeyword(keyword) {
        const feedbackText = document.getElementById('feedbackText').value;

        if (!feedbackText.trim()) {
            this.showError('Please enter or load a feedback report first.');
            return;
        }

        const count = this.countKeywordOccurrences(feedbackText, keyword);

        const searchRecord = {
            keyword,
            count,
            timestamp: new Date().toLocaleString()
        };
        this.searchHistory.unshift(searchRecord);

        if (this.searchHistory.length > 10) {
            this.searchHistory = this.searchHistory.slice(0, 10);
        }

        this.displaySearchResult(searchRecord);
        this.updateSearchHistory();
    }

    countKeywordOccurrences(text, keyword) {
        const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        const matches = text.match(regex);
        return matches ? matches.length : 0;
    }

    displaySearchResult(result) {
        const resultElement = document.getElementById('currentResult');
        resultElement.innerHTML = `
            <h4>Search Result</h4>
            <p><strong>Keyword:</strong> "${result.keyword}"</p>
            <p><strong>Occurrences:</strong> ${result.count}</p>
            <p><strong>Search Time:</strong> ${result.timestamp}</p>
            ${result.count > 0 ? '<p class="success">✓ Keyword found in the report</p>' : '<p class="error">⚠ Keyword not found in the report</p>'}
        `;
    }

    updateSearchHistory() {
        const historyElement = document.getElementById('searchHistoryList');

        if (this.searchHistory.length === 0) {
            historyElement.innerHTML = '<p class="no-history">No searches performed yet.</p>';
            return;
        }

        historyElement.innerHTML = this.searchHistory.map(record => `
            <div class="history-item">
                <div>
                    <strong>"${record.keyword}"</strong> - ${record.count} occurrence${record.count !== 1 ? 's' : ''}
                    <br><small>${record.timestamp}</small>
                </div>
                <button class="btn btn--secondary" onclick="app.repeatSearch('${record.keyword}')">Search Again</button>
            </div>
        `).join('');
    }

    repeatSearch(keyword) {
        document.getElementById('keywordInput').value = keyword;
        this.searchKeyword(keyword);
    }

    clearSearchHistory() {
        this.searchHistory = [];
        this.updateSearchHistory();
        document.getElementById('currentResult').innerHTML = '<p>Search history cleared. Enter a keyword to start searching...</p>';
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = message;

        const container = document.querySelector('.task-section');
        container.insertBefore(errorDiv, container.firstChild);

        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CustomerSatisfactionSystem();
});