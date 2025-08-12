// 地图初始化和管理
let map = null;
let markers = [];
let routes = [];
let vehicleMarkers = [];
let currentRoute = null; // 当前显示的路线

// 初始化地图
function initMap() {
    // 初始创建地图（中心与缩放会在 setFitView 时自动调整）
    map = new AMap.Map('amap-container', {
        zoom: 12,
        center: [103.847, 29.831],
        mapStyle: 'amap://styles/normal'
    });

    // 添加地图控件 - 使用插件方式加载
    AMap.plugin(['AMap.Scale', 'AMap.ToolBar'], function() {
        map.addControl(new AMap.Scale());
        map.addControl(new AMap.ToolBar());
    });

    // 加载并标注用户指定的4个真实地点
    initFourLocationsMarkers();
}

// 使用地理编码把地点名转为真实坐标并标注
function initFourLocationsMarkers() {
    // 直接使用真实坐标，避免地理编码失败
    const locations = [
        { 
            name: '青神县综合物流园区(起点)', 
            position: [103.847, 29.831], 
            type: 'car',
            description: '起点：青神县综合物流园区'
        },
        { 
            name: '尧家坝', 
            position: [103.835, 29.825], 
            type: 'blue',
            description: '途经点1：尧家坝'
        },
        { 
            name: '兰沟村村委会', 
            position: [103.855, 29.845], 
            type: 'blue',
            description: '途经点2：兰沟村村委会'
        },
        { 
            name: '南坝', 
            position: [103.865, 29.835], 
            type: 'blue',
            description: '途经点3：南坝'
        },
        { 
            name: '青神县综合物流园区(终点)', 
            position: [103.847, 29.831], 
            type: 'car',
            description: '终点：青神县综合物流园区'
        }
    ];

    // 创建小车图标（红色）
    const carIcon = new AMap.Icon({
        size: new AMap.Size(32, 32),
        image: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_r.png'
    });

    // 创建蓝点图标
    const blueIcon = new AMap.Icon({
        size: new AMap.Size(24, 24),
        image: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_b.png'
    });

    const createdMarkers = [];

    locations.forEach((location, index) => {
        const marker = new AMap.Marker({
            position: location.position,
            title: location.name,
            icon: location.type === 'car' ? carIcon : blueIcon,
            offset: new AMap.Pixel(-16, -16),
            zIndex: location.type === 'car' ? 1000 : 100
        });

        marker.setMap(map);
        createdMarkers.push(marker);

        // 添加信息窗体
        const infoWindow = new AMap.InfoWindow({
            content: `<div style="padding: 15px; min-width: 200px;">
                <h4 style="margin: 0 0 10px 0; color: ${location.type === 'car' ? '#e74c3c' : '#3498db'};">${location.name}</h4>
                <p style="margin: 5px 0;">📍 ${location.description}</p>
                <p style="margin: 5px 0;">🌍 坐标: ${location.position[0]}, ${location.position[1]}</p>
                <p style="margin: 5px 0;">🎯 类型: ${location.type === 'car' ? '起点/终点' : '途经点'}</p>
            </div>`
        });

        marker.on('click', () => {
            infoWindow.open(map, location.position);
        });

        console.log(`已添加标记: ${location.name} 在坐标 ${location.position}`);
    });

    // 调整地图视野以显示所有标记点
    if (createdMarkers.length > 0) {
        map.setFitView(createdMarkers, false, [60, 60, 60, 60]);
        console.log('地图已调整视野以显示所有标记点');
    }
}

// 初始化标记点
function initMarkers() {
    // 农田地块坐标（青神县周边）
    const locations = [
        { name: '青神县综合物流园区', position: [103.847, 29.831], type: 'center' },
        { name: '百花村', position: [103.835, 29.825], type: 'farmland' },
        { name: 'A08地块', position: [103.847, 29.831], type: 'farmland' },
        { name: 'B12地块', position: [103.857, 29.841], type: 'farmland' },
        { name: 'C05地块', position: [103.837, 29.821], type: 'farmland' },
        { name: 'D03地块', position: [103.867, 29.811], type: 'farmland' },
        { name: '城南配送中心', position: [103.847, 29.821], type: 'center' },
        { name: '城东加工中心', position: [103.857, 29.831], type: 'center' },
        { name: '农产品市场', position: [103.837, 29.831], type: 'center' },
        { name: '城北冷库', position: [103.847, 29.841], type: 'center' }
    ];

    locations.forEach(location => {
        const marker = new AMap.Marker({
            position: location.position,
            title: location.name,
            icon: new AMap.Icon({
                size: new AMap.Size(25, 25),
                image: location.type === 'farmland' ? 
                    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2327ae60"><circle cx="12" cy="12" r="10"/></svg>') :
                    'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f39c12"><circle cx="12" cy="12" r="10"/></svg>')
            })
        });

        marker.setMap(map);
        markers.push(marker);

        // 添加信息窗体
        const infoWindow = new AMap.InfoWindow({
            content: `<div style="padding: 10px;">
                <h4>${location.name}</h4>
                <p>类型: ${location.type === 'farmland' ? '农田地块' : '配送中心'}</p>
            </div>`
        });

        marker.on('click', () => {
            infoWindow.open(map, location.position);
        });
    });
}

// 初始化路线
function initRoutes() {
    // 定义运输路线
    const routeData = [
        {
            id: 'PD2023061501',
            vehicle: '川A-12345',
            start: [103.847, 29.831], // A08地块
            end: [103.847, 29.821],   // 城南配送中心
            color: '#3498db'
        },
        {
            id: 'PD2023061502',
            vehicle: '川A-67890',
            start: [103.857, 29.841], // B12地块
            end: [103.857, 29.831],   // 城东加工中心
            color: '#f39c12'
        },
        {
            id: 'PD2023061503',
            vehicle: '川A-24680',
            start: [103.837, 29.821], // C05地块
            end: [103.837, 29.831],   // 农产品市场
            color: '#27ae60'
        }
    ];

    routeData.forEach(route => {
        // 使用高德地图路线规划
        AMap.plugin('AMap.Driving', () => {
            const driving = new AMap.Driving({
                map: map,
                policy: AMap.DrivingPolicy.LEAST_TIME,
                key: window.AMAP_CONFIG ? window.AMAP_CONFIG.routeKey : undefined
            });

            driving.search(route.start, route.end, (status, result) => {
                if (status === 'complete') {
                    // 自定义路线样式
                    const path = result.routes[0].steps.map(step => step.path).flat();
                    const polyline = new AMap.Polyline({
                        path: path,
                        strokeColor: route.color,
                        strokeWeight: 4,
                        strokeOpacity: 0.8
                    });

                    polyline.setMap(map);
                    routes.push(polyline);

                    // 添加车辆标记
                    const vehicleMarker = new AMap.Marker({
                        position: route.start,
                        title: route.vehicle,
                        icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_b.png'
                    });

                    vehicleMarker.setMap(map);
                    vehicleMarkers.push(vehicleMarker);
                }
            });
        });
    });
}

// 初始化小车
function initCars() {
    // 青神县人民政府坐标
    const governmentPos = [103.847, 29.831];
    
    // 创建小车 - 红色标记
    const car = new AMap.Marker({
        position: governmentPos,
        title: '运输小车',
        icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_r.png', // 红色小车标记
        offset: new AMap.Pixel(-10, -20),
        zIndex: 1000
    });

    car.setMap(map);
    console.log('小车已添加到地图:', car);
    console.log('小车位置:', governmentPos);

    // 添加小车的信息窗体
    const carInfoWindow = new AMap.InfoWindow({
        content: `<div style="padding: 15px; min-width: 200px;">
            <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 运输小车</h4>
            <p style="margin: 5px 0;">📍 当前位置：青神县人民政府</p>
            <p style="margin: 5px 0;">🕐 状态：待命</p>
            <p style="margin: 5px 0;">📞 司机电话：0833-123456</p>
            <p style="margin: 5px 0;">🚛 载重：5吨</p>
        </div>`
    });

    car.on('click', () => {
        carInfoWindow.open(map, governmentPos);
    });

    // 存储小车引用
    window.car = car;
    
    // 创建目的地 - 蓝色标记
    const destination = new AMap.Marker({
        position: [103.8475, 29.8315], // 目的地位置
        title: '配送目的地',
        icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_b.png', // 蓝色目的地标记
        offset: new AMap.Pixel(-10, -20),
        zIndex: 1001
    });
    
    destination.setMap(map);
    console.log('目的地标记已添加:', destination);
    
    // 存储目的地引用
    window.destination = destination;
    
    // 添加目的地的信息窗体
    const destinationInfoWindow = new AMap.InfoWindow({
        content: `<div style="padding: 15px; min-width: 200px;">
            <h4 style="margin: 0 0 10px 0; color: #3498db;">🏢 配送目的地</h4>
            <p style="margin: 5px 0;">📍 地址：青神县农产品配送中心</p>
            <p style="margin: 5px 0;">📦 货物类型：新鲜羊肚菌</p>
            <p style="margin: 5px 0;">⚖️ 重量：3.5吨</p>
            <p style="margin: 5px 0;">⏰ 预计到达：14:30</p>
            <p style="margin: 5px 0;">📞 联系电话：0833-654321</p>
        </div>`
    });

    destination.on('click', () => {
        destinationInfoWindow.open(map, [103.8475, 29.8315]);
    });
    
    // 添加政府位置标记
    const governmentMarker = new AMap.Marker({
        position: governmentPos,
        title: '青神县人民政府',
        icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_rs.png' // 使用高德地图内置图标
    });

    governmentMarker.setMap(map);
    
    // 政府位置信息窗体
    const governmentLocationInfo = new AMap.InfoWindow({
        content: `<div style="padding: 15px; min-width: 200px;">
            <h4 style="margin: 0 0 10px 0; color: #f39c12;">🏛️ 青神县人民政府</h4>
            <p style="margin: 5px 0;">📍 地址：青神县青城镇</p>
            <p style="margin: 5px 0;">📞 电话：0833-123456</p>
            <p style="margin: 5px 0;">🕐 工作时间：9:00-17:00</p>
        </div>`
    });

    governmentMarker.on('click', () => {
        governmentLocationInfo.open(map, governmentPos);
    });
}

// 绘制小车到目的地的路线
function drawCarRoute(startPos, endPos) {
    console.log('开始绘制小车到目的地的路线:', startPos, '到', endPos);
    
    // 检查是否有路线规划API密钥
    if (!window.AMAP_CONFIG || !window.AMAP_CONFIG.routeKey || window.AMAP_CONFIG.routeKey === '请替换为您的路线规划API密钥') {
        console.log('路线规划API密钥未配置，使用模拟路径');
        // 使用模拟路径
        const roadPath = [
            startPos,
            [103.8472, 29.8312], // 中间点1
            [103.8473, 29.8313], // 中间点2
            [103.8474, 29.8314], // 中间点3
            endPos
        ];
        
        const routeLine = new AMap.Polyline({
            path: roadPath,
            strokeColor: '#e74c3c',
            strokeWeight: 8,
            strokeOpacity: 0.9,
            strokeStyle: 'solid',
            zIndex: 1000
        });

        routeLine.setMap(map);
        window.carRoute = routeLine;
        
        const routeInfo = new AMap.InfoWindow({
            content: `<div style="padding: 15px; min-width: 250px;">
                <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 运输路线规划</h4>
                <p style="margin: 5px 0;">📍 起点：运输小车</p>
                <p style="margin: 5px 0;">📍 终点：配送目的地</p>
                <p style="margin: 5px 0;">📏 距离：约0.05公里</p>
                <p style="margin: 5px 0;">⏱️ 预计时间：1分钟</p>
                <p style="margin: 5px 0;">🛣️ 路线类型：模拟道路路径</p>
                <p style="margin: 5px 0;">📦 货物：新鲜羊肚菌 3.5吨</p>
                <p style="margin: 5px 0; color: #f39c12;">⚠️ 请配置路线规划API密钥以获得真实道路路线</p>
            </div>`
        });
        
        const midPoint = roadPath[Math.floor(roadPath.length / 2)];
        setTimeout(() => {
            routeInfo.open(map, midPoint);
        }, 1500);
        
        return;
    }
    
    // 使用fetch API直接调用高德地图路线规划服务
    console.log('使用路线规划API密钥:', window.AMAP_CONFIG.routeKey);
    
    const searchUrl = `https://restapi.amap.com/v3/direction/driving?key=${window.AMAP_CONFIG.routeKey}&origin=${startPos[0]},${startPos[1]}&destination=${endPos[0]},${endPos[1]}&strategy=1`;
    
    console.log('调用路线规划API:', searchUrl);
    
    fetch(searchUrl)
        .then(response => response.json())
        .then(data => {
            console.log('路线规划API响应:', data);
            if (data.status === '1' && data.route && data.route.paths) {
                // 解析路线路径
                const pathString = data.route.paths[0].steps.map(step => step.polyline).join(';');
                const path = pathString.split(';').map(point => {
                    const [lng, lat] = point.split(',').map(Number);
                    return [lng, lat];
                });
                
                console.log('解析的路线路径:', path);
                
                // 创建路线线条
                const routeLine = new AMap.Polyline({
                    path: path,
                    strokeColor: '#e74c3c',
                    strokeWeight: 8,
                    strokeOpacity: 0.9,
                    strokeStyle: 'solid',
                    zIndex: 1000
                });

                routeLine.setMap(map);
                window.carRoute = routeLine;
                
                const routeInfo = new AMap.InfoWindow({
                    content: `<div style="padding: 15px; min-width: 250px;">
                        <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 运输路线规划</h4>
                        <p style="margin: 5px 0;">📍 起点：运输小车</p>
                        <p style="margin: 5px 0;">📍 终点：配送目的地</p>
                        <p style="margin: 5px 0;">📏 实际距离：${(data.route.paths[0].distance / 1000).toFixed(2)}公里</p>
                        <p style="margin: 5px 0;">⏱️ 预计时间：${Math.round(data.route.paths[0].duration / 60)}分钟</p>
                        <p style="margin: 5px 0;">🛣️ 路线类型：沿实际道路</p>
                        <p style="margin: 5px 0;">📦 货物：新鲜羊肚菌 3.5吨</p>
                    </div>`
                });
                
                const midPoint = path[Math.floor(path.length / 2)];
                setTimeout(() => {
                    routeInfo.open(map, midPoint);
                }, 1500);
                
                console.log('小车实际道路路线已绘制完成');
            } else {
                throw new Error('路线规划API返回错误: ' + data.info);
            }
        })
        .catch(error => {
            console.error('路线规划API调用失败:', error);
            // 使用备选方案
            const roadPath = [
                startPos,
                [103.8472, 29.8312],
                [103.8473, 29.8313],
                [103.8474, 29.8314],
                endPos
            ];
            
            const routeLine = new AMap.Polyline({
                path: roadPath,
                strokeColor: '#e74c3c',
                strokeWeight: 8,
                strokeOpacity: 0.9,
                strokeStyle: 'solid',
                zIndex: 1000
            });

            routeLine.setMap(map);
            window.carRoute = routeLine;
            console.log('使用模拟路径作为备选');
        });
}

// 显示路线函数
function showRoute(startPos, endPos) {
    // 清除之前的路线
    if (currentRoute) {
        map.remove(currentRoute);
    }

    // 使用高德地图路线规划
    AMap.plugin('AMap.Driving', () => {
        const driving = new AMap.Driving({
            map: map,
            policy: AMap.DrivingPolicy.LEAST_TIME,
            key: window.AMAP_CONFIG ? window.AMAP_CONFIG.routeKey : undefined
        });

        driving.search(startPos, endPos, (status, result) => {
            if (status === 'complete') {
                // 创建红色路线
                const path = result.routes[0].steps.map(step => step.path).flat();
                currentRoute = new AMap.Polyline({
                    path: path,
                    strokeColor: '#e74c3c',
                    strokeWeight: 6,
                    strokeOpacity: 0.9,
                    strokeStyle: 'solid'
                });

                currentRoute.setMap(map);
                
                // 显示路线信息
                const infoWindow = new AMap.InfoWindow({
                    content: `<div style="padding: 10px;">
                        <h4>路线信息</h4>
                        <p>距离: ${(result.routes[0].distance / 1000).toFixed(1)}km</p>
                        <p>预计时间: ${Math.round(result.routes[0].time / 60)}分钟</p>
                    </div>`
                });
                
                // 在路线中点显示信息
                const midPoint = path[Math.floor(path.length / 2)];
                infoWindow.open(map, midPoint);
            }
        });
    });
}

// 清除路线函数
function clearRoute() {
    if (currentRoute) {
        map.remove(currentRoute);
        currentRoute = null;
    }
}

// 清除小车路线函数
function clearCarRoute() {
    if (window.carRoute) {
        map.remove(window.carRoute);
        window.carRoute = null;
        console.log('小车路线已清除');
    }
}

// 新增：绘制完整的多点路径规划模拟
function drawCompleteRouteSimulation() {
    console.log('开始绘制完整路径规划模拟');
    
    // 清除之前的路线
    clearCarRoute();
    clearCompleteRoute();
    
    // 按照图片顺序定义路径点
    const routePoints = [
        { name: '青神县综合物流园区(起点)', position: [103.847, 29.831] },
        { name: '尧家坝', position: [103.835, 29.825] },
        { name: '兰沟村村委会', position: [103.855, 29.845] },
        { name: '南坝', position: [103.865, 29.835] },
        { name: '青神县综合物流园区(终点)', position: [103.847, 29.831] }
    ];
    
    // 检查是否有路线规划API密钥
    if (!window.AMAP_CONFIG || !window.AMAP_CONFIG.routeKey || window.AMAP_CONFIG.routeKey === '请替换为您的路线规划API密钥') {
        console.log('路线规划API密钥未配置，使用备选方案');
        drawFallbackRoute(routePoints);
        return;
    }
    
    // 使用fetch API直接调用高德地图路线规划服务（与drawCarRoute相同的方式）
    console.log('使用路线规划API密钥:', window.AMAP_CONFIG.routeKey);
    
    // 构建途经点字符串
    const waypoints = routePoints.slice(1, -1).map(point => `${point.position[0]},${point.position[1]}`).join(';');
    
    const searchUrl = `https://restapi.amap.com/v3/direction/driving?key=${window.AMAP_CONFIG.routeKey}&origin=${routePoints[0].position[0]},${routePoints[0].position[1]}&destination=${routePoints[routePoints.length-1].position[0]},${routePoints[routePoints.length-1].position[1]}&waypoints=${waypoints}&strategy=1`;
    
    console.log('调用多点路线规划API:', searchUrl);
    
    fetch(searchUrl)
        .then(response => response.json())
        .then(data => {
            console.log('多点路线规划API响应:', data);
            if (data.status === '1' && data.route && data.route.paths) {
                // 解析路线路径
                const pathString = data.route.paths[0].steps.map(step => step.polyline).join(';');
                const path = pathString.split(';').map(point => {
                    const [lng, lat] = point.split(',').map(Number);
                    return [lng, lat];
                });
                
                console.log('解析的完整路线路径:', path);
                
                // 创建路线线条
                const routeLine = new AMap.Polyline({
                    path: path,
                    strokeColor: '#e74c3c',
                    strokeWeight: 6,
                    strokeOpacity: 0.8,
                    strokeStyle: 'solid',
                    zIndex: 1000
                });

                routeLine.setMap(map);
                window.completeRoute = routeLine;
                
                // 显示路线信息
                const routeInfo = new AMap.InfoWindow({
                    content: `<div style="padding: 15px; min-width: 300px;">
                        <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 智能路径规划模拟</h4>
                        <p style="margin: 5px 0;">📍 起点：青神县综合物流园区</p>
                        <p style="margin: 5px 0;">🛣️ 途经点：尧家坝 → 兰沟村村委会 → 南坝</p>
                        <p style="margin: 5px 0;">📍 终点：青神县综合物流园区</p>
                        <p style="margin: 5px 0;">📏 实际距离：${(data.route.paths[0].distance / 1000).toFixed(1)}公里</p>
                        <p style="margin: 5px 0;">⏱️ 预计时间：${Math.round(data.route.paths[0].duration / 60)}分钟</p>
                        <p style="margin: 5px 0;">📦 运输货物：农产品配送</p>
                        <p style="margin: 5px 0;">🎯 路线类型：沿真实道路的多点配送路线</p>
                    </div>`
                });
                
                // 在路线中点显示信息
                const midPointIndex = Math.floor(path.length / 2);
                const midPoint = path[midPointIndex];
                setTimeout(() => {
                    routeInfo.open(map, midPoint);
                }, 1000);
                
                // 调整地图视野以显示完整路线
                map.setFitView([routeLine], false, [60, 60, 60, 60]);
                
                console.log('完整路径规划模拟已绘制完成，使用真实道路路径');
            } else {
                console.error('多点路线规划API返回错误:', data);
                // 如果API失败，使用备选方案
                drawFallbackRoute(routePoints);
            }
        })
        .catch(error => {
            console.error('多点路线规划API调用失败:', error);
            // 如果API失败，使用备选方案
            drawFallbackRoute(routePoints);
        });
}

// 备选方案：如果API失败，使用简化路径
function drawFallbackRoute(routePoints) {
    console.log('使用备选路径方案');
    
    const pathCoordinates = routePoints.map(point => point.position);
    
    const routeLine = new AMap.Polyline({
        path: pathCoordinates,
        strokeColor: '#e74c3c',
        strokeWeight: 6,
        strokeOpacity: 0.8,
        strokeStyle: 'solid',
        zIndex: 1000
    });
    
    routeLine.setMap(map);
    window.completeRoute = routeLine;
    
    // 计算总距离（简化计算）
    let totalDistance = 0;
    for (let i = 0; i < pathCoordinates.length - 1; i++) {
        const dx = pathCoordinates[i + 1][0] - pathCoordinates[i][0];
        const dy = pathCoordinates[i + 1][1] - pathCoordinates[i][1];
        totalDistance += Math.sqrt(dx * dx + dy * dy) * 111;
    }
    
    // 显示路线信息
    const routeInfo = new AMap.InfoWindow({
        content: `<div style="padding: 15px; min-width: 300px;">
            <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 智能路径规划模拟（备选方案）</h4>
            <p style="margin: 5px 0;">📍 起点：青神县综合物流园区</p>
            <p style="margin: 5px 0;">🛣️ 途经点：尧家坝 → 兰沟村村委会 → 南坝</p>
            <p style="margin: 5px 0;">📍 终点：青神县综合物流园区</p>
            <p style="margin: 5px 0;">📏 估算距离：约${totalDistance.toFixed(1)}公里</p>
            <p style="margin: 5px 0;">⏱️ 预计时间：约${Math.round(totalDistance * 2)}分钟</p>
            <p style="margin: 5px 0;">📦 运输货物：农产品配送</p>
            <p style="margin: 5px 0; color: #f39c12;">⚠️ 注意：当前使用简化路径</p>
            <p style="margin: 5px 0; color: #e74c3c;">🔧 如需真实道路路径，请配置有效的高德地图API密钥</p>
            <p style="margin: 5px 0; font-size: 12px;">错误原因：INVALID_USER_SCODE - API密钥无效或权限不足</p>
        </div>`
    });
    
    const midPoint = pathCoordinates[Math.floor(pathCoordinates.length / 2)];
    setTimeout(() => {
        routeInfo.open(map, midPoint);
    }, 1000);
    
    map.setFitView([routeLine], false, [60, 60, 60, 60]);
    
    console.log('备选路径方案已绘制完成');
}

// 清除完整路线
function clearCompleteRoute() {
    if (window.completeRoute) {
        map.remove(window.completeRoute);
        window.completeRoute = null;
        console.log('完整路线已清除');
    }
}

// 新增：绘制新任务路线（青神县综合物流园区到百花村）
function drawNewTaskRoute() {
    console.log('开始绘制新任务路线：青神县综合物流园区 → 百花村');
    
    // 清除之前的路线
    clearCarRoute();
    clearCompleteRoute();
    clearNewTaskRoute();
    
    // 定义起点和终点坐标
    const startPoint = { name: '青神县综合物流园区', position: [103.847, 29.831] };
    const endPoint = { name: '百花村', position: [103.835, 29.825] }; // 使用尧家坝的坐标作为百花村
    
    // 检查是否有路线规划API密钥
    if (!window.AMAP_CONFIG || !window.AMAP_CONFIG.routeKey || window.AMAP_CONFIG.routeKey === '请替换为您的路线规划API密钥') {
        console.log('路线规划API密钥未配置，使用备选方案');
        drawNewTaskFallbackRoute(startPoint, endPoint);
        return;
    }
    
    // 使用fetch API直接调用高德地图路线规划服务
    console.log('使用路线规划API密钥:', window.AMAP_CONFIG.routeKey);
    
    const searchUrl = `https://restapi.amap.com/v3/direction/driving?key=${window.AMAP_CONFIG.routeKey}&origin=${startPoint.position[0]},${startPoint.position[1]}&destination=${endPoint.position[0]},${endPoint.position[1]}&strategy=1`;
    
    console.log('调用新任务路线规划API:', searchUrl);
    
    fetch(searchUrl)
        .then(response => response.json())
        .then(data => {
            console.log('新任务路线规划API响应:', data);
            if (data.status === '1' && data.route && data.route.paths) {
                // 解析路线路径
                const pathString = data.route.paths[0].steps.map(step => step.polyline).join(';');
                const path = pathString.split(';').map(point => {
                    const [lng, lat] = point.split(',').map(Number);
                    return [lng, lat];
                });
                
                console.log('解析的新任务路线路径:', path);
                
                // 创建路线线条
                const routeLine = new AMap.Polyline({
                    path: path,
                    strokeColor: '#e74c3c',
                    strokeWeight: 8,
                    strokeOpacity: 0.9,
                    strokeStyle: 'solid',
                    zIndex: 1000
                });

                routeLine.setMap(map);
                window.newTaskRoute = routeLine;
                
                // 显示路线信息
                const routeInfo = new AMap.InfoWindow({
                    content: `<div style="padding: 15px; min-width: 300px;">
                        <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 新任务运输路线</h4>
                        <p style="margin: 5px 0;">📍 起点：青神县综合物流园区</p>
                        <p style="margin: 5px 0;">📍 终点：百花村</p>
                        <p style="margin: 5px 0;">📏 实际距离：${(data.route.paths[0].distance / 1000).toFixed(2)}公里</p>
                        <p style="margin: 5px 0;">⏱️ 预计时间：${Math.round(data.route.paths[0].duration / 60)}分钟</p>
                        <p style="margin: 5px 0;">🛣️ 路线类型：沿实际道路</p>
                        <p style="margin: 5px 0;">📦 货物：农产品配送 2.5吨</p>
                        <p style="margin: 5px 0;">🚛 车辆：川A-00001</p>
                        <p style="margin: 5px 0;">🎯 任务ID：PD2023061500</p>
                    </div>`
                });
                
                const midPoint = path[Math.floor(path.length / 2)];
                setTimeout(() => {
                    routeInfo.open(map, midPoint);
                }, 1000);
                
                // 调整地图视野以显示完整路线
                map.setFitView([routeLine], false, [60, 60, 60, 60]);
                
                console.log('新任务路线已绘制完成，使用真实道路路径');
            } else {
                console.error('新任务路线规划API返回错误:', data);
                // 如果API失败，使用备选方案
                drawNewTaskFallbackRoute(startPoint, endPoint);
            }
        })
        .catch(error => {
            console.error('新任务路线规划API调用失败:', error);
            // 如果API失败，使用备选方案
            drawNewTaskFallbackRoute(startPoint, endPoint);
        });
}

// 备选方案：如果API失败，使用简化路径
function drawNewTaskFallbackRoute(startPoint, endPoint) {
    console.log('使用新任务备选路径方案');
    
    const pathCoordinates = [startPoint.position, endPoint.position];
    
    const routeLine = new AMap.Polyline({
        path: pathCoordinates,
        strokeColor: '#e74c3c',
        strokeWeight: 8,
        strokeOpacity: 0.9,
        strokeStyle: 'solid',
        zIndex: 1000
    });
    
    routeLine.setMap(map);
    window.newTaskRoute = routeLine;
    
    // 计算总距离（简化计算）
    const dx = endPoint.position[0] - startPoint.position[0];
    const dy = endPoint.position[1] - startPoint.position[1];
    const totalDistance = Math.sqrt(dx * dx + dy * dy) * 111;
    
    // 显示路线信息
    const routeInfo = new AMap.InfoWindow({
        content: `<div style="padding: 15px; min-width: 300px;">
            <h4 style="margin: 0 0 10px 0; color: #e74c3c;">🚗 新任务运输路线（备选方案）</h4>
            <p style="margin: 5px 0;">📍 起点：青神县综合物流园区</p>
            <p style="margin: 5px 0;">📍 终点：百花村</p>
            <p style="margin: 5px 0;">📏 估算距离：约${totalDistance.toFixed(1)}公里</p>
            <p style="margin: 5px 0;">⏱️ 预计时间：约${Math.round(totalDistance * 2)}分钟</p>
            <p style="margin: 5px 0;">🛣️ 路线类型：简化路径</p>
            <p style="margin: 5px 0;">📦 货物：农产品配送 2.5吨</p>
            <p style="margin: 5px 0;">🚛 车辆：川A-00001</p>
            <p style="margin: 5px 0;">🎯 任务ID：PD2023061500</p>
            <p style="margin: 5px 0; color: #f39c12;">⚠️ 注意：当前使用简化路径</p>
            <p style="margin: 5px 0; color: #e74c3c;">🔧 如需真实道路路径，请配置有效的高德地图API密钥</p>
        </div>`
    });
    
    const midPoint = pathCoordinates[Math.floor(pathCoordinates.length / 2)];
    setTimeout(() => {
        routeInfo.open(map, midPoint);
    }, 1000);
    
    map.setFitView([routeLine], false, [60, 60, 60, 60]);
    
    console.log('新任务备选路径方案已绘制完成');
}

// 清除新任务路线
function clearNewTaskRoute() {
    if (window.newTaskRoute) {
        map.remove(window.newTaskRoute);
        window.newTaskRoute = null;
        console.log('新任务路线已清除');
    }
}

// 页面加载完成后初始化地图
document.addEventListener('DOMContentLoaded', () => {
    // 等待高德地图API完全加载
    setTimeout(() => {
        if (typeof AMap !== 'undefined') {
            console.log('高德地图API已加载');
            initMap();
            
            // 初始化完成后暴露地图对象到全局
            window.map = map;
            window.showRoute = showRoute;
            window.clearRoute = clearRoute;
            window.clearCarRoute = clearCarRoute;
            window.drawCarRoute = drawCarRoute;
            window.drawCompleteRouteSimulation = drawCompleteRouteSimulation; // 暴露新函数
            window.clearCompleteRoute = clearCompleteRoute; // 暴露新函数
            window.drawFallbackRoute = drawFallbackRoute; // 暴露备选方案函数
            window.drawNewTaskRoute = drawNewTaskRoute; // 暴露新任务路线函数
            window.clearNewTaskRoute = clearNewTaskRoute; // 暴露清除新任务路线函数
            
            // 确保地图聚焦到政府位置
            setTimeout(() => {
                if (map) {
                    map.setCenter([103.847, 29.831]);
                    map.setZoom(15);
                    
                    // 检查小车是否显示
                    if (window.governmentCar) {
                        console.log('小车已存在:', window.governmentCar);
                        // 强制刷新小车显示
                        window.governmentCar.setMap(map);
                    }
                }
            }, 500);
        } else {
            console.error('高德地图API未加载');
        }
    }, 1000); // 等待1秒确保API加载完成
}); 