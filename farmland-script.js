// Vue 3 应用
const { createApp, ref, reactive, onMounted } = Vue;

const app = createApp({
  setup() {
    // 页面切换功能
    const switchToTransport = () => {
      window.location.href = 'index.html';
    };

    const switchToParkManagement = () => {
      window.location.href = 'park-management.html';
    };

    // 农田地图交互功能
    const initFarmlandMap = () => {
      // 为每个农田区域添加点击事件
      const hexPlots = document.querySelectorAll('.hex-plot');
      
      hexPlots.forEach(plot => {
        plot.addEventListener('click', (event) => {
          // 移除其他选中状态
          hexPlots.forEach(p => p.classList.remove('selected'));
          
          // 添加选中状态
          plot.classList.add('selected');
          
          // 获取地块信息
          const plotId = plot.getAttribute('data-plot');
          const plotName = plot.querySelector('.plot-label')?.textContent || plotId;
          
          // 显示地块信息
          ElMessage({ 
            message: `选中地块: ${plotName}`, 
            type: 'info' 
          });
          
          // 这里可以添加更多交互逻辑
          console.log('选中的地块:', plotId, plotName);
        });
      });
    };

    // 筛选和导出功能
    const filterFarmland = () => {
      ElMessage({ message: '筛选功能开发中...', type: 'info' });
    };

    const exportFarmland = () => {
      ElMessage({ message: '导出功能开发中...', type: 'info' });
    };

    // 查看全部统计
    const viewAllStats = () => {
      ElMessage({ message: '查看全部统计', type: 'info' });
    };

    // 查看全部记录
    const viewAllRecords = () => {
      ElMessage({ message: '查看全部记录', type: 'info' });
    };

    onMounted(() => {
      // 初始化农田地图交互
      setTimeout(() => {
        initFarmlandMap();
      }, 100);
    });

    return {
      switchToTransport,
      switchToParkManagement,
      filterFarmland,
      exportFarmland,
      viewAllStats,
      viewAllRecords
    };
  }
});

app.use(ElementPlus);
app.mount('#app'); 