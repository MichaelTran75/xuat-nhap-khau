        const colors = {
            navy: '#002D5C',
            emerald: '#2C7A7B',
            ruby: '#A94442',
            gold: '#B7791F',
            beige: '#E2D6C0',
            grid: 'rgba(0, 45, 92, 0.1)'
        };

        Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";
        Chart.defaults.color = colors.navy;
        Chart.defaults.font.size = 11;

        const commonOptions = {
            maintainAspectRatio: false,
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        usePointStyle: true,
                        boxWidth: 6,
                        font: { family: "'Playfair Display', serif", size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: colors.navy,
                    titleFont: { family: "'Playfair Display', serif", size: 13 },
                    padding: 12,
                    cornerRadius: 2,
                    displayColors: false,
                    callbacks: {
                        labelTextColor: function() {
                            return colors.beige;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: colors.grid, drawBorder: false },
                    ticks: { color: colors.navy, font: {family: 'serif'} }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: colors.navy }
                }
            }
        };

        function createGrowthChart() {
            const ctx = document.getElementById('growthChart').getContext('2d');

            const { labels, partial, export: exportData, import: importData } = TRADE.growth;

            const balanceData = exportData.map((exp, i) => (exp - importData[i]).toFixed(2));
            const balanceColors = balanceData.map((v, i) => i === partial ? 'rgba(169, 68, 66, 0.45)' : (v >= 0 ? colors.emerald : colors.ruby));
            const dashPartial = { borderDash: c => c.p1DataIndex === partial ? [5, 4] : undefined };

            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Xuất khẩu',
                            data: exportData,
                            borderColor: colors.emerald,
                            backgroundColor: colors.emerald,
                            borderWidth: 2,
                            tension: 0.3,
                            pointBackgroundColor: colors.beige,
                            pointBorderColor: colors.emerald,
                            segment: dashPartial,
                            order: 1
                        },
                        {
                            label: 'Nhập khẩu',
                            data: importData,
                            borderColor: colors.ruby,
                            backgroundColor: colors.ruby,
                            borderWidth: 2,
                            tension: 0.3,
                            pointBackgroundColor: colors.beige,
                            pointBorderColor: colors.ruby,
                            segment: dashPartial,
                            order: 2
                        },
                        {
                            label: 'Thặng dư',
                            data: balanceData,
                            type: 'bar',
                            backgroundColor: balanceColors,
                            barPercentage: 0.4,
                            order: 3,
                            yAxisID: 'y1'
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        y: {
                            ...commonOptions.scales.y,
                            title: { display: true, text: 'Tỷ USD', font: {family: 'serif', style: 'italic'} }
                        },
                        x: commonOptions.scales.x,
                        y1: {
                            position: 'right',
                            grid: { display: false },
                            title: { display: true, text: 'Cán cân', color: colors.gold, font: {family: 'serif', style: 'italic'} },
                            ticks: { color: colors.gold }
                        }
                    }
                }
            });
        }

        function createExportChart() {
            const ctx = document.getElementById('exportChart').getContext('2d');
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: TRADE.exportMarkets.map(m => m.short),
                    datasets: [{
                        label: 'Kim ngạch (Tỷ USD)',
                        data: TRADE.exportMarkets.map(m => m.value),
                        backgroundColor: [
                            colors.emerald,
                            'rgba(44, 122, 123, 0.8)',
                            'rgba(44, 122, 123, 0.6)',
                            'rgba(44, 122, 123, 0.4)',
                            'rgba(44, 122, 123, 0.2)'
                        ],
                        borderColor: colors.emerald,
                        borderWidth: 1,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    ...commonOptions,
                    indexAxis: 'y',
                    plugins: { legend: { display: false } }
                }
            });
        }

        function createImportChart() {
            const ctx = document.getElementById('importChart').getContext('2d');
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: TRADE.importMarkets.map(m => m.short),
                    datasets: [{
                        label: 'Kim ngạch (Tỷ USD)',
                        data: TRADE.importMarkets.map(m => m.value),
                        backgroundColor: [
                            colors.ruby,
                            'rgba(169, 68, 66, 0.8)',
                            'rgba(169, 68, 66, 0.6)',
                            'rgba(169, 68, 66, 0.4)',
                            'rgba(169, 68, 66, 0.2)'
                        ],
                        borderColor: colors.ruby,
                        borderWidth: 1,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    ...commonOptions,
                    indexAxis: 'y',
                    plugins: { legend: { display: false } }
                }
            });
        }

        window.onload = function() {
            createGrowthChart();
            createExportChart();
            createImportChart();
            document.addEventListener('contextmenu', event => event.preventDefault());
        };
