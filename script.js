document.addEventListener('DOMContentLoaded', () => {
    const val4mAInput = document.getElementById('val4mA');
    const val20mAInput = document.getElementById('val20mA');
    const calculateBtn = document.getElementById('calculateBtn');
    const resultsSection = document.getElementById('resultsSection');
    const equationDisplay = document.getElementById('equationDisplay');
    const tableBody = document.getElementById('signalTableBody');
    const ctx = document.getElementById('signalChart').getContext('2d');

    let chart = null;

    calculateBtn.addEventListener('click', () => {
        const y1 = parseFloat(val4mAInput.value);
        const y2 = parseFloat(val20mAInput.value);

        if (isNaN(y1) || isNaN(y2)) {
            alert('Please enter valid numbers for both fields.');
            return;
        }

        calculateAndDisplay(y1, y2);
    });

    function calculateAndDisplay(y1, y2) {
        // x1 = 4, x2 = 20
        const x1 = 4;
        const x2 = 20;

        // Calculate slope (m)
        const m = (y2 - y1) / (x2 - x1);

        // Calculate intercept (c) -> y = mx + c -> c = y - mx
        const c = y1 - (m * x1);

        // Display Equation
        const sign = c >= 0 ? '+' : '-';
        equationDisplay.textContent = `y = ${m.toFixed(4)}x ${sign} ${Math.abs(c).toFixed(4)}`;

        // Generate Data
        const dataPoints = [];
        const labels = [];

        tableBody.innerHTML = ''; // Clear previous

        for (let x = 4; x <= 20; x++) {
            const y = (m * x) + c;

            // Add to chart data
            labels.push(x);
            dataPoints.push(y);

            // Add to table
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${x} mA</td>
                <td>${y.toFixed(4)}</td>
            `;
            tableBody.appendChild(row);
        }

        // Render Chart
        renderChart(labels, dataPoints, m, c);

        // Show results
        resultsSection.classList.remove('hidden');
    }

    function renderChart(labels, data, m, c) {
        if (chart) {
            chart.destroy();
        }

        // Create extended data range to show all quadrants similar to reference
        const extendedLabels = [];
        const extendedData = [];

        // Calculate key points
        const yAt4 = m * 4 + c;
        const yAt20 = m * 20 + c;

        // Use symmetric range for better visual balance across all quadrants
        const maxAbsValue = Math.max(
            Math.abs(yAt4),
            Math.abs(yAt20),
            Math.abs(c), // y-intercept
            100 // minimum range
        );

        // Create symmetric ranges for both axes
        const axisRange = Math.ceil(maxAbsValue * 1.5);
        const minX = -axisRange;
        const maxX = axisRange;
        const minY = -axisRange;
        const maxY = axisRange;

        // Generate points for the extended line
        const step = (maxX - minX) / 50;
        for (let x = minX; x <= maxX; x += step) {
            extendedLabels.push(parseFloat(x.toFixed(2)));
            extendedData.push(m * x + c);
        }

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: extendedLabels,
                datasets: [{
                    label: 'Signal Value',
                    data: extendedData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5], // Dashed line
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    fill: false,
                    tension: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function (context) {
                                return `x: ${context.label}, y: ${context.parsed.y.toFixed(4)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        min: minX,
                        max: maxX,
                        title: {
                            display: true,
                            text: 'Current (mA)',
                            color: '#94a3b8',
                            font: {
                                size: 14,
                                weight: '600'
                            }
                        },
                        grid: {
                            display: true,
                            color: function (context) {
                                if (Math.abs(context.tick.value) < 0.001) {
                                    return '#60a5fa'; // Bright blue for origin axis
                                }
                                return 'rgba(148, 163, 184, 0.15)'; // Light grid
                            },
                            lineWidth: function (context) {
                                return Math.abs(context.tick.value) < 0.001 ? 3 : 1; // Thicker origin line
                            },
                            drawBorder: true,
                            drawOnChartArea: true,
                            drawTicks: true
                        },
                        ticks: {
                            color: '#94a3b8',
                            font: {
                                size: 11
                            },
                            stepSize: Math.ceil(axisRange / 5)
                        },
                        border: {
                            display: true,
                            color: '#334155'
                        }
                    },
                    y: {
                        min: minY,
                        max: maxY,
                        title: {
                            display: true,
                            text: 'Physical Value',
                            color: '#94a3b8',
                            font: {
                                size: 14,
                                weight: '600'
                            }
                        },
                        grid: {
                            display: true,
                            color: function (context) {
                                if (Math.abs(context.tick.value) < 0.001) {
                                    return '#60a5fa'; // Bright blue for origin axis
                                }
                                return 'rgba(148, 163, 184, 0.15)'; // Light grid
                            },
                            lineWidth: function (context) {
                                return Math.abs(context.tick.value) < 0.001 ? 3 : 1; // Thicker origin line
                            },
                            drawBorder: true,
                            drawOnChartArea: true,
                            drawTicks: true
                        },
                        ticks: {
                            color: '#94a3b8',
                            font: {
                                size: 11
                            },
                            stepSize: Math.ceil(axisRange / 5)
                        },
                        border: {
                            display: true,
                            color: '#334155'
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }
});
