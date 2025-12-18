// YouTube Trend Analysis Frontend
// API Configuration
const API_BASE_URL = 'http://localhost:5000/api/videos';

// Global Variables
let yearlyChart, countryChart, monthlyChart;

// Chart Colors
const CHART_COLORS = {
    primary: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
    gradient: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'],
    country: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#8AC926', '#1982C4', '#6A4C93', '#F15BB5']
};

// Global error handler
function handleApiError(error, context = '') {
    console.error(`Error ${context}:`, error);
    
    // Show error to user
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <strong>Error ${context}</strong>: ${error.message || 'Network error'}
        <br><small>Check if server is running at ${API_BASE_URL}</small>
    `;
    
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.prepend(errorDiv);
        
        // Auto remove after 10 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 10000);
    }
    
    return null;
}

// Test API connection on startup
async function testConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/test`);
        if (!response.ok) throw new Error('API not responding');
        const data = await response.json();
        console.log('✅ API connection successful:', data.message);
        return true;
    } catch (error) {
        handleApiError(error, 'connecting to API');
        
        // Show big warning
        const warning = document.createElement('div');
        warning.className = 'error-message';
        warning.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 1000;
            padding: 20px;
            background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
            color: white;
            border-radius: 10px;
            text-align: center;
            max-width: 600px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        `;
        warning.innerHTML = `
            <h3><i class="fas fa-exclamation-triangle"></i> Backend Not Connected</h3>
            <p>Please make sure the backend server is running:</p>
            <p><strong>Open terminal in backend folder and run:</strong></p>
            <p><code>npm start</code></p>
            <p>Then refresh this page.</p>
            <button onclick="location.reload()" style="
                margin-top: 10px;
                padding: 8px 20px;
                background: white;
                color: #f5576c;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
            ">Refresh Page</button>
        `;
        document.body.appendChild(warning);
        return false;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 YouTube Trend Analysis Frontend Loading...');
    console.log(`📡 API Base URL: ${API_BASE_URL}`);
    
    // Update record count in header
    updateRecordCount();
    
    // Test connection first
    const connected = await testConnection();
    if (connected) {
        // Load all data
        await Promise.all([
            loadDashboardData(),
            loadTopVideos(),
            loadTopChannels(),
            loadCharts()
        ]);
        
        // Show success message
        showSuccessMessage('Dashboard loaded successfully!');
    }
});

// Update record count in header
async function updateRecordCount() {
    try {
        const response = await fetch(`${API_BASE_URL}/count`);
        if (!response.ok) return;
        
        const data = await response.json();
        const countElement = document.getElementById('totalVideos');
        if (countElement && data.totalVideos) {
            const count = data.totalVideos;
            if (count >= 1000000) {
                countElement.textContent = (count / 1000000).toFixed(1) + 'M';
            } else if (count >= 1000) {
                countElement.textContent = (count / 1000).toFixed(1) + 'K';
            } else {
                countElement.textContent = count;
            }
        }
    } catch (error) {
        // Silent fail for header update
        console.log('Could not update header count');
    }
}

// Show loading state
function showLoading(elementId, text = 'Loading...') {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `<span class="loading"></span> ${text}`;
        element.classList.add('loading');
    }
}

// Remove loading state
function removeLoading(elementId, content = '') {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('loading');
        if (content) element.textContent = content;
    }
}

// Show success message
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        ${message}
    `;
    
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.prepend(successDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }
}

// Format numbers for display
function formatNumber(num) {
    if (!num && num !== 0) return '0';
    
    if (num >= 1000000000) {
        return (num / 1000000000).toFixed(1) + 'B';
    } else if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Load dashboard summary data
async function loadDashboardData() {
    try {
        // Show loading states
        showLoading('totalVideosCount', 'Loading...');
        showLoading('totalViews', 'Loading...');
        showLoading('totalLikes', 'Loading...');
        showLoading('totalComments', 'Loading...');
        
        // Load total count
        const countResponse = await fetch(`${API_BASE_URL}/count`);
        if (!countResponse.ok) throw new Error('Failed to get count');
        const countData = await countResponse.json();
        
        const totalVideosElement = document.getElementById('totalVideos');
        if (totalVideosElement) {
            totalVideosElement.textContent = formatNumber(countData.totalVideos) + '+';
        }
        
        removeLoading('totalVideosCount', formatNumber(countData.totalVideos));

        // Load summary statistics
        const summaryResponse = await fetch(`${API_BASE_URL}/summary`);
        if (!summaryResponse.ok) throw new Error('Failed to get summary');
        const summaryData = await summaryResponse.json();
        
        if (summaryData.formatted) {
            removeLoading('totalViews', summaryData.formatted.totalViews);
            removeLoading('totalLikes', summaryData.formatted.totalLikes);
            removeLoading('totalComments', summaryData.formatted.totalComments);
        } else {
            removeLoading('totalViews', '0');
            removeLoading('totalLikes', '0');
            removeLoading('totalComments', '0');
        }

    } catch (error) {
        handleApiError(error, 'loading dashboard data');
        removeLoading('totalVideosCount', 'Error');
        removeLoading('totalViews', 'Error');
        removeLoading('totalLikes', 'Error');
        removeLoading('totalComments', 'Error');
    }
}

// Load charts
async function loadCharts() {
    await Promise.all([
        loadYearlyChart(),
        loadCountryChart(),
        loadMonthlyChart()
    ]);
}

// Load top videos
async function loadTopVideos() {
    try {
        const response = await fetch(`${API_BASE_URL}/top-views/10`);
        if (!response.ok) throw new Error('Failed to get top videos');
        const data = await response.json();
        
        const tableBody = document.getElementById('topVideosBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        if (data.videos && data.videos.length > 0) {
            data.videos.forEach((video, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td title="${video.title || 'No title'}">
                        ${(video.title || 'Untitled').substring(0, 50)}
                        ${(video.title && video.title.length > 50) ? '...' : ''}
                    </td>
                    <td>${video.channel || 'Unknown'}</td>
                    <td>${video.views || '0'}</td>
                    <td>${video.likes || '0'}</td>
                    <td><span class="country-flag">${video.country || 'N/A'}</span></td>
                `;
                tableBody.appendChild(row);
            });
        } else {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 20px;">
                        <i class="fas fa-info-circle"></i> No video data available
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading top videos');
    }
}

// Load top channels
async function loadTopChannels() {
    try {
        const response = await fetch(`${API_BASE_URL}/top-channels/10`);
        if (!response.ok) throw new Error('Failed to get top channels');
        const channels = await response.json();
        
        const tableBody = document.getElementById('topChannelsBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        if (channels && channels.length > 0) {
            channels.forEach((channel, index) => {
                const percentage = Math.min((channel.videoCount / 500) * 100, 100);
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${channel._id || 'Unknown Channel'}</td>
                    <td>${formatNumber(channel.videoCount || 0)}</td>
                    <td>
                        <div class="performance-bar">
                            <div class="bar" style="width: ${percentage}%"></div>
                            <span class="percentage">${percentage.toFixed(1)}%</span>
                        </div>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } else {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 20px;">
                        <i class="fas fa-info-circle"></i> No channel data available
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading top channels');
    }
}

// Load yearly statistics chart
async function loadYearlyChart() {
    try {
        const response = await fetch(`${API_BASE_URL}/yearly-stats`);
        if (!response.ok) throw new Error('Failed to get yearly stats');
        const yearlyData = await response.json();
        
        const ctx = document.getElementById('yearlyChart');
        if (!ctx) return;
        
        if (yearlyChart) {
            yearlyChart.destroy();
        }
        
        const labels = yearlyData.map(d => d.year || 'N/A');
        const videoData = yearlyData.map(d => d.totalVideos || 0);
        const viewData = yearlyData.map(d => Math.round(d.avgViews || 0));
        
        yearlyChart = new Chart(ctx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Total Videos',
                        data: videoData,
                        backgroundColor: CHART_COLORS.primary[0],
                        borderColor: CHART_COLORS.primary[0],
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Avg Views',
                        data: viewData,
                        backgroundColor: CHART_COLORS.primary[1],
                        borderColor: CHART_COLORS.primary[1],
                        borderWidth: 1,
                        type: 'line',
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        labels: {
                            color: '#fff'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.datasetIndex === 0) {
                                    label += formatNumber(context.parsed.y);
                                } else {
                                    label += formatNumber(context.parsed.y);
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#fff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        ticks: {
                            color: '#fff',
                            callback: function(value) {
                                return formatNumber(value);
                            }
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        ticks: {
                            color: '#fff',
                            callback: function(value) {
                                return formatNumber(value);
                            }
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    } catch (error) {
        handleApiError(error, 'loading yearly chart');
    }
}

// Load country distribution chart
async function loadCountryChart() {
    try {
        const response = await fetch(`${API_BASE_URL}/country-distribution`);
        if (!response.ok) throw new Error('Failed to get country distribution');
        const countryData = await response.json();
        
        const ctx = document.getElementById('countryChart');
        if (!ctx) return;
        
        if (countryChart) {
            countryChart.destroy();
        }
        
        const labels = countryData.map(d => d._id || 'Unknown');
        const data = countryData.map(d => d.count || 0);
        
        countryChart = new Chart(ctx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: CHART_COLORS.country.slice(0, labels.length),
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    borderWidth: 2,
                    hoverOffset: 20
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#fff',
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const percentage = ((value / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
                                return `${label}: ${formatNumber(value)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        handleApiError(error, 'loading country chart');
    }
}

// Load monthly trend chart
async function loadMonthlyChart() {
    try {
        const response = await fetch(`${API_BASE_URL}/monthly-trend/2023`);
        if (!response.ok) throw new Error('Failed to get monthly trend');
        const monthlyData = await response.json();
        
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;
        
        if (monthlyChart) {
            monthlyChart.destroy();
        }
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const videoCount = new Array(12).fill(0);
        const engagement = new Array(12).fill(0);
        
        monthlyData.forEach(item => {
            const monthIndex = (item._id || 1) - 1;
            if (monthIndex >= 0 && monthIndex < 12) {
                videoCount[monthIndex] = item.videoCount || 0;
                engagement[monthIndex] = parseFloat(item.avgEngagement || 0);
            }
        });
        
        monthlyChart = new Chart(ctx.getContext('2d'), {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Video Count',
                        data: videoCount,
                        borderColor: CHART_COLORS.gradient[0],
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Engagement Ratio',
                        data: engagement,
                        borderColor: CHART_COLORS.gradient[3],
                        backgroundColor: 'rgba(245, 87, 108, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#fff'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.datasetIndex === 0) {
                                    label += formatNumber(context.parsed.y);
                                } else {
                                    label += context.parsed.y.toFixed(2);
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#fff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        ticks: {
                            color: '#fff',
                            callback: function(value) {
                                return formatNumber(value);
                            }
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        ticks: {
                            color: '#fff'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    } catch (error) {
        handleApiError(error, 'loading monthly chart');
    }
}

// Query Functions
async function loadCategoryPopularity() {
    try {
        const resultsDiv = document.getElementById('queryResults');
        resultsDiv.innerHTML = '<div class="loading"></div> Loading category data...';
        
        const response = await fetch(`${API_BASE_URL}/category-popularity`);
        if (!response.ok) throw new Error('Failed to get category popularity');
        const data = await response.json();
        
        if (data && data.length > 0) {
            const maxCount = Math.max(...data.map(d => d.count || 0));
            
            resultsDiv.innerHTML = `
                <h3><i class="fas fa-list"></i> Category Popularity Analysis</h3>
                <div class="query-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Category ID</th>
                                <th>Video Count</th>
                                <th>Average Views</th>
                                <th>Popularity Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map((item, index) => {
                                const percentage = ((item.count || 0) / maxCount) * 100;
                                return `
                                    <tr>
                                        <td><strong>${item._id}</strong></td>
                                        <td>${formatNumber(item.count || 0)}</td>
                                        <td>${formatNumber(Math.round(item.avgViews || 0))}</td>
                                        <td>
                                            <div class="progress-bar">
                                                <div class="progress" style="width: ${percentage}%"></div>
                                                <span class="progress-text">${percentage.toFixed(1)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            resultsDiv.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No category data available</p>
                </div>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading category popularity');
        const resultsDiv = document.getElementById('queryResults');
        resultsDiv.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                Failed to load category data
            </div>
        `;
    }
}

async function loadPopularTags() {
    try {
        const resultsDiv = document.getElementById('queryResults');
        resultsDiv.innerHTML = '<div class="loading"></div> Loading popular tags...';
        
        const response = await fetch(`${API_BASE_URL}/popular-tags/15`);
        if (!response.ok) throw new Error('Failed to get popular tags');
        const data = await response.json();
        
        if (data && data.length > 0) {
            const maxCount = Math.max(...data.map(d => d.count || 0));
            
            resultsDiv.innerHTML = `
                <h3><i class="fas fa-tags"></i> Most Popular Tags</h3>
                <div class="tags-cloud">
                    ${data.map(tag => {
                        const size = 1 + (tag.count / maxCount) * 2;
                        return `
                            <span class="tag" style="font-size: ${size}rem">
                                ${tag._id} <span class="tag-count">(${formatNumber(tag.count)})</span>
                            </span>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            resultsDiv.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No tag data available</p>
                </div>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading popular tags');
    }
}

async function loadCountryPerformance() {
    try {
        const resultsDiv = document.getElementById('queryResults');
        resultsDiv.innerHTML = '<div class="loading"></div> Loading country performance...';
        
        const response = await fetch(`${API_BASE_URL}/country-performance`);
        if (!response.ok) throw new Error('Failed to get country performance');
        const data = await response.json();
        
        if (data && data.length > 0) {
            const maxViews = Math.max(...data.map(d => d.avgViews || 0));
            
            resultsDiv.innerHTML = `
                <h3><i class="fas fa-flag"></i> Country Performance Comparison</h3>
                <div class="query-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Country</th>
                                <th>Avg Views</th>
                                <th>Avg Likes</th>
                                <th>Total Videos</th>
                                <th>Performance</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map((item, index) => {
                                const percentage = ((item.avgViews || 0) / maxViews) * 100;
                                return `
                                    <tr>
                                        <td><span class="country-flag">${item._id}</span></td>
                                        <td>${formatNumber(Math.round(item.avgViews || 0))}</td>
                                        <td>${formatNumber(Math.round(item.avgLikes || 0))}</td>
                                        <td>${formatNumber(item.totalVideos || 0)}</td>
                                        <td>
                                            <div class="performance-bar">
                                                <div class="bar" style="width: ${percentage}%"></div>
                                                <span class="percentage">${percentage.toFixed(1)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            resultsDiv.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No country performance data available</p>
                </div>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading country performance');
    }
}

async function loadViewRange() {
    try {
        const resultsDiv = document.getElementById('queryResults');
        resultsDiv.innerHTML = '<div class="loading"></div> Loading videos by view range...';
        
        const min = 100000;
        const max = 500000;
        const response = await fetch(`${API_BASE_URL}/view-range/${min}/${max}`);
        if (!response.ok) throw new Error('Failed to get videos by view range');
        const data = await response.json();
        
        if (data && data.length > 0) {
            resultsDiv.innerHTML = `
                <h3><i class="fas fa-filter"></i> Videos with ${formatNumber(min)} - ${formatNumber(max)} Views</h3>
                <div class="query-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Video Title</th>
                                <th>Channel</th>
                                <th>Views</th>
                                <th>Likes</th>
                                <th>Country</th>
                                <th>Engagement</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.slice(0, 10).map(video => {
                                const engagement = ((video.likes || 0) / (video.views || 1) * 100).toFixed(2);
                                return `
                                    <tr>
                                        <td title="${video.title || ''}">
                                            ${(video.title || 'Untitled').substring(0, 40)}...
                                        </td>
                                        <td>${video.channel_title || 'Unknown'}</td>
                                        <td>${formatNumber(video.views || 0)}</td>
                                        <td>${formatNumber(video.likes || 0)}</td>
                                        <td><span class="country-flag">${video.country || 'N/A'}</span></td>
                                        <td>
                                            <span class="engagement-badge ${engagement > 5 ? 'high' : engagement > 2 ? 'medium' : 'low'}">
                                                ${engagement}%
                                            </span>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            resultsDiv.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No videos found in this view range</p>
                </div>
            `;
        }
    } catch (error) {
        handleApiError(error, 'loading view range');
    }
}

// Refresh all data
async function refreshAllData() {
    showSuccessMessage('Refreshing data...');
    
    await Promise.all([
        loadDashboardData(),
        loadTopVideos(),
        loadTopChannels(),
        loadCharts()
    ]);
    
    showSuccessMessage('Data refreshed successfully!');
}

// Add refresh button functionality
document.addEventListener('DOMContentLoaded', function() {
    // Create refresh button if not exists
    if (!document.getElementById('refreshBtn')) {
        const refreshBtn = document.createElement('button');
        refreshBtn.id = 'refreshBtn';
        refreshBtn.className = 'refresh-btn';
        refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Data';
        refreshBtn.onclick = refreshAllData;
        
        const header = document.querySelector('.header');
        if (header) {
            header.appendChild(refreshBtn);
        }
    }
});

// Add CSS for new elements
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .loading {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        border-top-color: #4facfe;
        animation: spin 1s ease-in-out infinite;
        margin-right: 10px;
        vertical-align: middle;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    .error-message {
        background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
        padding: 15px;
        border-radius: 10px;
        margin: 10px 0;
        text-align: center;
        font-weight: bold;
        animation: fadeIn 0.3s ease;
    }

    .success-message {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        padding: 15px;
        border-radius: 10px;
        margin: 10px 0;
        text-align: center;
        font-weight: bold;
        animation: fadeIn 0.3s ease;
    }

    .no-data {
        text-align: center;
        padding: 40px;
        color: rgba(255, 255, 255, 0.7);
    }

    .no-data i {
        font-size: 3rem;
        margin-bottom: 15px;
        color: rgba(255, 255, 255, 0.3);
    }

    .country-flag {
        display: inline-block;
        padding: 3px 8px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        font-weight: bold;
        font-size: 0.9em;
    }

    .engagement-badge {
        padding: 3px 8px;
        border-radius: 12px;
        font-size: 0.8em;
        font-weight: bold;
    }

    .engagement-badge.high {
        background: linear-gradient(135deg, #43e97b, #38f9d7);
        color: #000;
    }

    .engagement-badge.medium {
        background: linear-gradient(135deg, #4facfe, #00f2fe);
        color: #fff;
    }

    .engagement-badge.low {
        background: linear-gradient(135deg, #f5576c, #f093fb);
        color: #fff;
    }

    .progress-bar {
        position: relative;
        width: 100%;
        height: 8px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        overflow: hidden;
    }

    .progress-bar .progress {
        height: 100%;
        background: linear-gradient(90deg, #43e97b, #38f9d7);
        border-radius: 4px;
        transition: width 0.3s ease;
    }

    .progress-bar .progress-text {
        position: absolute;
        right: 5px;
        top: -20px;
        font-size: 0.8em;
        color: rgba(255, 255, 255, 0.7);
    }

    .performance-bar {
        position: relative;
        width: 100%;
        height: 10px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 5px;
        overflow: hidden;
    }

    .performance-bar .bar {
        height: 100%;
        background: linear-gradient(90deg, #4facfe, #00f2fe);
        border-radius: 5px;
        transition: width 0.3s ease;
    }

    .performance-bar .percentage {
        position: absolute;
        right: 5px;
        top: -20px;
        font-size: 0.8em;
        color: rgba(255, 255, 255, 0.7);
    }

    .tags-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
        padding: 20px;
        justify-content: center;
    }

    .tag {
        padding: 8px 15px;
        background: linear-gradient(45deg, #667eea, #764ba2);
        border-radius: 20px;
        color: white;
        font-weight: 600;
        transition: all 0.3s ease;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
    }

    .tag:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 20px rgba(102, 126, 234, 0.4);
    }

    .tag-count {
        font-size: 0.8em;
        opacity: 0.8;
    }

    .refresh-btn {
        padding: 10px 20px;
        background: linear-gradient(45deg, #4facfe, #00f2fe);
        border: none;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .refresh-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 20px rgba(79, 172, 254, 0.4);
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(additionalStyles);

console.log('✅ script.js loaded successfully');