// Vue 3 应用
const { createApp, ref, reactive, onMounted, computed } = Vue;
const { ArrowRight, Phone } = ElementPlusIconsVue;

// Element Plus 消息组件降级处理（CDN加载失败时不阻塞功能）
if (typeof window !== 'undefined' && typeof window.ElMessage === 'undefined') {
  window.ElMessage = ({ message }) => {
    try {
      console.log(`[消息] ${message}`);
    } catch (_) {}
  };
}



const app = createApp({
  setup() {
    // 响应式数据
    const allocationStrategy = ref('shortest-time');
    const weatherFactor = ref(true);
    const roadFactor = ref(true);
    const loadFactor = ref(true);
    const statusFilter = ref('全部状态');
    const viewFilter = ref('all');
    const selectedVehicle = ref('川A-12345');

    // 车辆数据
    const vehicles = reactive([
      {
        id: '川A-12345',
        type: '冷藏车',
        status: 'in-transit',
        driver: '张明',
        phone: '13800138001',
        currentTask: {
          id: 'PD2023061501',
          origin: '青神县A08地块',
          destination: '城南配送中心',
          cargo: '新鲜羊肚菌 3.5吨',
          departureTime: '今日 10:25',
          eta: '今日 13:45',
          currentLocation: '距离终点12.5km',
          temperature: '5.2°C',
          humidity: '65%',
          speed: '45km/h',
          distance: '28.3km'
        }
      },
      {
        id: '川A-67890',
        type: '普通货车',
        status: 'delayed',
        driver: '李强',
        phone: '13800138002',
        currentTask: {
          id: 'PD2023061502',
          origin: '青神县B12地块',
          destination: '城东加工中心',
          cargo: '新鲜蔬菜 2.8吨',
          departureTime: '今日 09:15',
          eta: '今日 15:30',
          currentLocation: '距离终点18.2km',
          temperature: '8.5°C',
          humidity: '72%',
          speed: '38km/h',
          distance: '22.1km'
        }
      },
      { id: '川A-13579', type: '冷藏车', status: 'fault', driver: '王刚', phone: '13800138003', currentTask: null },
      {
        id: '川A-24680',
        type: '普通货车',
        status: 'in-transit',
        driver: '赵敏',
        phone: '13800138004',
        currentTask: {
          id: 'PD2023061503',
          origin: '青神县C05地块',
          destination: '农产品市场',
          cargo: '食用菌 1.2吨',
          departureTime: '今日 11:00',
          eta: '今日 14:20',
          currentLocation: '距离终点8.7km',
          temperature: '6.8°C',
          humidity: '68%',
          speed: '52km/h',
          distance: '15.3km'
        }
      }
    ]);

    // 任务数据（用于底部表格）
    const tasks = reactive([
      { id: 'PD2023061501', origin: 'A08地块', destination: '城南配送中心', cargo: '新鲜羊肚菌 3.5吨', vehicle: '川A-12345', status: 'in-transit', priority: 'high' },
      { id: 'PD2023061502', origin: 'B12地块', destination: '城东加工中心', cargo: '新鲜蔬菜 2.8吨', vehicle: '川A-67890', status: 'delayed', priority: 'medium' },
      { id: 'PD2023061503', origin: 'C05地块', destination: '农产品市场', cargo: '食用菌 1.2吨', vehicle: '川A-24680', status: 'in-transit', priority: 'medium' },
      { id: 'PD2023061428', origin: 'D03地块', destination: '城北冷库', cargo: '保鲜菇类 2.1吨', vehicle: '川A-97531', status: 'completed', priority: 'low' }
    ]);

    // 当前车辆（右侧详情联动）
    const currentVehicle = computed(() => vehicles.find(v => v.id === selectedVehicle.value) || null);

    

    // —— 方法 ——
    const selectVehicle = (vehicleId) => {
      selectedVehicle.value = vehicleId;
      ElMessage({ message: `选中车辆: ${vehicleId}`, type: 'info' });
    };

    const simulateRealTimeData = () => {
      setInterval(() => {
        vehicles.forEach(v => {
          if (v.currentTask) {
            const dv = Math.random() * 10 - 5;
            v.currentTask.speed = Math.max(30, Math.min(60, parseFloat(v.currentTask.speed) + dv)) + 'km/h';
            const d = parseFloat(v.currentTask.speed) * 0.1;
            const cur = parseFloat(v.currentTask.distance);
            v.currentTask.distance = (cur + d).toFixed(1) + 'km';
            const remain = Math.max(0, parseFloat(v.currentTask.currentLocation.replace('距离终点', '').replace('km', '')) - d);
            v.currentTask.currentLocation = `距离终点${remain.toFixed(1)}km`;
          }
        });
      }, 5000);
    };

    const handleIntelligentAllocation = () => {
      ElMessage({ message: '正在执行智能分配算法...', type: 'info' });
      setTimeout(() => ElMessage({ message: '智能分配完成！已优化8个任务路线', type: 'success' }), 2000);
    };
    const handleRoutePlanning = () => {
      ElMessage({ message: '正在计算运输路线...', type: 'info' });
      
      // 检查地图是否已初始化
      if (window.map && window.drawCompleteRouteSimulation) {
        // 调用完整路径规划模拟
        window.drawCompleteRouteSimulation();
        
        setTimeout(() => {
          ElMessage({ message: '路径规划完成！显示完整的多点配送路线', type: 'success' });
        }, 1500);
      } else {
        ElMessage({ message: '地图功能未初始化', type: 'error' });
      }
    };

    const trackVehicle = (vehicleId) => ElMessage({ message: `正在追踪车辆 ${vehicleId}`, type: 'info' });
    
    // 新增：追踪新任务（青神县综合物流园区到百花村）
    const trackNewTask = () => {
      ElMessage({ message: '正在追踪新任务：青神县综合物流园区 → 百花村', type: 'info' });
      
      // 检查地图是否已初始化
      if (window.map && window.drawNewTaskRoute) {
        // 调用新任务的路径规划
        window.drawNewTaskRoute();
        
        setTimeout(() => {
          ElMessage({ message: '路径规划完成！显示青神县综合物流园区到百花村的运输路线', type: 'success' });
        }, 1500);
      } else {
        ElMessage({ message: '地图功能未初始化', type: 'error' });
      }
    };
    const viewDetails = (taskId) => ElMessage({ message: `查看任务 ${taskId} 详情`, type: 'info' });
    const communicateWithDriver = (vehicleId) => {
      const v = vehicles.find(x => x.id === vehicleId);
      if (v) ElMessage({ message: `正在连接司机 ${v.driver} (${v.phone})`, type: 'info' });
    };
    const startRealTimeTracking = (vehicleId) => ElMessage({ message: `启动车辆 ${vehicleId} 实时追踪`, type: 'info' });

    // 查看全部任务方法
    const viewAllTasks = () => {
      ElMessage({ message: '显示全部任务', type: 'info' });
      // 这里可以添加显示全部任务的逻辑
    };

    // 查看全部车辆方法
    const viewAllVehicles = () => {
      ElMessage({ message: '显示全部车辆', type: 'info' });
      // 这里可以添加显示全部车辆的逻辑
    };

    // 监听状态过滤器变化
    const handleStatusFilterChange = (value) => {
      console.log('状态过滤器变化:', value);
      ElMessage({ message: `切换到: ${value}`, type: 'info' });
    };

    // 过滤器切换方法
    const setActiveFilter = (filterType) => {
      // 移除所有按钮的active类
      document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
      
      // 为当前点击的按钮添加active类
      const clickedBtn = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.filter-btn') : null;
      if (clickedBtn) {
        clickedBtn.classList.add('active');
      }
      
      // 根据过滤器类型执行相应操作
      switch (filterType) {
        case 'path':
          ElMessage({ message: '显示路径信息', type: 'info' });
          // 这里可以添加显示路径相关的逻辑
          break;
        case 'vehicle':
          ElMessage({ message: '显示车辆信息', type: 'info' });
          // 这里可以添加显示车辆相关的逻辑
          break;
        case 'road':
          ElMessage({ message: '显示路况信息', type: 'info' });
          // 这里可以添加显示路况相关的逻辑
          break;
      }
    };

    onMounted(() => {
      console.log('Vue应用已挂载，当前状态过滤器值:', statusFilter.value);
      
      // 等待地图初始化完成
      setTimeout(() => {
        simulateRealTimeData();

        // 地图点击交互
        document.querySelectorAll('.vehicle').forEach(el => {
          el.addEventListener('click', () => selectVehicle(el.getAttribute('data-vehicle')));
        });
        document.querySelectorAll('.location').forEach(el => {
          el.addEventListener('click', () => ElMessage({ message: `查看位置: ${el.getAttribute('data-location')}`, type: 'info' }));
        });
      }, 500);
    });

    // 页面切换功能
    const switchToParkManagement = () => {
      window.location.href = 'park-management.html';
    };

    const switchToFarmlandDetails = () => {
      window.location.href = 'farmland-details.html';
    };

    return {
      allocationStrategy, weatherFactor, roadFactor, loadFactor,
      statusFilter, viewFilter, selectedVehicle,
      vehicles, tasks, currentVehicle,
      selectVehicle, handleIntelligentAllocation, handleRoutePlanning,
      trackVehicle, trackNewTask, viewDetails, communicateWithDriver, startRealTimeTracking,
      setActiveFilter, viewAllTasks, handleStatusFilterChange, viewAllVehicles,
      switchToParkManagement, switchToFarmlandDetails
    };
  }
});

app.use(ElementPlus);
app.component('ArrowRight', ArrowRight);
app.component('Phone', Phone);
app.mount('#app');

/* 路径动画与交互增强（沿用你的实现） */
const style = document.createElement('style');
style.textContent = `
@keyframes routeFlow{
  0%{background:linear-gradient(90deg,transparent 0%,currentColor 50%,transparent 100%);background-size:200% 100%;background-position:-200% 0}
  100%{background:linear-gradient(90deg,transparent 0%,currentColor 50%,transparent 100%);background-size:200% 100%;background-position:200% 0}
}
.vehicle.selected .vehicle-icon{transform:scale(1.2);box-shadow:0 0 18px rgba(52,152,219,.6);z-index:10}
.map-grid{animation:gridMove 20s linear infinite}
@keyframes gridMove{
  0%{background-position:0 0,0 10px,10px -10px,-10px 0}
  100%{background-position:20px 20px,20px 30px,30px 10px,10px 20px}
}
`;
document.head.appendChild(style);
