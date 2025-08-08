const { createApp } = Vue;

createApp({
    setup() {
        const switchToTransport = () => {
            window.location.href = 'index.html';
        };

        const switchToFarmlandDetails = () => {
            window.location.href = 'farmland-details.html';
        };

        const viewAllMonitoring = () => {
            ElMessage.info('查看全部监控功能');
        };

        const viewAllScheduledVehicles = () => {
            ElMessage.info('查看全部预约车辆功能');
        };

        // 全屏功能
        const toggleFullscreen = () => {
            const layoutContainer = document.querySelector('.layout-container');
            if (!layoutContainer) return;
            
            if (!document.fullscreenElement) {
                // 进入全屏
                if (layoutContainer.requestFullscreen) {
                    layoutContainer.requestFullscreen();
                } else if (layoutContainer.webkitRequestFullscreen) {
                    layoutContainer.webkitRequestFullscreen();
                } else if (layoutContainer.msRequestFullscreen) {
                    layoutContainer.msRequestFullscreen();
                }
                ElMessage.success('已进入全屏模式');
            } else {
                // 退出全屏
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
                ElMessage.info('已退出全屏模式');
            }
        };

        // 刷新功能
        const refreshLayout = () => {
            ElMessage.info('正在刷新园区平面图...');
            
            // 模拟刷新过程
            setTimeout(() => {
                // 这里可以添加实际的刷新逻辑
                ElMessage.success('园区平面图已刷新');
            }, 1000);
        };

        // 初始化负荷率图表
        const initLoadRateChart = () => {
            const chartDom = document.getElementById('loadRateChart');
            if (!chartDom) return;
            
            const myChart = echarts.init(chartDom);
            
            const option = {
                title: {
                    text: '区域实时负荷率',
                    left: 'center',
                    textStyle: {
                        fontSize: 14,
                        fontWeight: 'normal',
                        color: '#2c3e50'
                    }
                },
                tooltip: {
                    trigger: 'axis',
                    axisPointer: {
                        type: 'shadow'
                    },
                    formatter: '{b}: {c}%'
                },
                grid: {
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: ['烘干区', '分拣区', '鲜品包装', '干货包装', '鲜品库', '干货库'],
                    axisTick: {
                        alignWithLabel: true
                    },
                    axisLabel: {
                        fontSize: 11,
                        color: '#666'
                    }
                },
                yAxis: {
                    type: 'value',
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLabel: {
                        formatter: '{value}%',
                        fontSize: 11,
                        color: '#666'
                    },
                    splitLine: {
                        lineStyle: {
                            color: '#f0f0f0'
                        }
                    }
                },
                series: [
                    {
                        name: '负荷率',
                        type: 'bar',
                        barWidth: '60%',
                        data: [
                            {value: 75, itemStyle: {color: '#ff9800'}},
                            {value: 90, itemStyle: {color: '#42a5f5'}},
                            {value: 65, itemStyle: {color: '#42a5f5'}},
                            {value: 40, itemStyle: {color: '#ff9800'}},
                            {value: 65, itemStyle: {color: '#42a5f5'}},
                            {value: 30, itemStyle: {color: '#ff9800'}}
                        ],
                        label: {
                            show: true,
                            position: 'top',
                            formatter: '{c}%',
                            fontSize: 11,
                            color: '#2c3e50'
                        },
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                            }
                        }
                    }
                ]
            };
            
            myChart.setOption(option);
            
            // 响应式调整
            window.addEventListener('resize', () => {
                myChart.resize();
            });
        };

        // 初始化园区平面图交互
        const initParkMapInteraction = () => {
            const areas = document.querySelectorAll('.area');
            const tooltip = document.getElementById('amount-tooltip');
            
            areas.forEach(area => {
                area.addEventListener('mouseenter', (e) => {
                    const amount = area.getAttribute('data-amount');
                    if (amount && tooltip) {
                        const rect = tooltip.querySelector('rect');
                        const text = tooltip.querySelector('text');
                        
                        // 更新提示框内容
                        text.textContent = `交易金额 ${amount}`;
                        
                        // 调整提示框宽度
                        const textWidth = text.getComputedTextLength();
                        rect.setAttribute('width', Math.max(120, textWidth + 20));
                        
                        // 显示提示框
                        tooltip.style.display = 'block';
                        
                        // 定位提示框
                        const rect2 = area.getBoundingClientRect();
                        const tooltipRect = tooltip.getBoundingClientRect();
                        const svgRect = document.querySelector('.park-map').getBoundingClientRect();
                        
                        let x = e.clientX - svgRect.left + 10;
                        let y = e.clientY - svgRect.top - 40;
                        
                        // 确保提示框不超出边界
                        if (x + tooltipRect.width > svgRect.width) {
                            x = svgRect.width - tooltipRect.width - 10;
                        }
                        if (y < 0) {
                            y = e.clientY - svgRect.top + 20;
                        }
                        
                        tooltip.setAttribute('transform', `translate(${x}, ${y})`);
                    }
                });
                
                area.addEventListener('mouseleave', () => {
                    if (tooltip) {
                        tooltip.style.display = 'none';
                    }
                });
                
                area.addEventListener('mousemove', (e) => {
                    if (tooltip && tooltip.style.display !== 'none') {
                        const svgRect = document.querySelector('.park-map').getBoundingClientRect();
                        const tooltipRect = tooltip.getBoundingClientRect();
                        
                        let x = e.clientX - svgRect.left + 10;
                        let y = e.clientY - svgRect.top - 40;
                        
                        // 确保提示框不超出边界
                        if (x + tooltipRect.width > svgRect.width) {
                            x = svgRect.width - tooltipRect.width - 10;
                        }
                        if (y < 0) {
                            y = e.clientY - svgRect.top + 20;
                        }
                        
                        tooltip.setAttribute('transform', `translate(${x}, ${y})`);
                    }
                });
            });
        };

        // 页面加载完成后初始化图表
        const onMounted = () => {
            setTimeout(() => {
                initLoadRateChart();
                initParkMapInteraction();
            }, 100);
        };

        return {
            switchToTransport,
            switchToFarmlandDetails,
            viewAllMonitoring,
            viewAllScheduledVehicles,
            toggleFullscreen,
            refreshLayout,
            onMounted
        };
    },
    mounted() {
        this.onMounted();
    }
}).mount('#app'); 