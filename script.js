document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById("tronEye");
    const ctx = canvas.getContext("2d");

    // Configurar tamaño del canvas
    const container = document.querySelector('.eye-container');
    let width = canvas.width = container.clientWidth;
    let height = canvas.height = container.clientHeight;

    const eye = {
        x: width / 2,
        y: height / 2,
        outerRadius: Math.min(width, height) * 0.3,
        middleRadius: Math.min(width, height) * 0.18,
        innerRadius: Math.min(width, height) * 0.06,
    };

    let mouse = { x: eye.x, y: eye.y };
    let isBlinking = false;
    let blinkProgress = 0;
    let scanLineY = -10;
    let isScanning = false;

    // Función para obtener colores según el tema
    function getThemeColors() {
        if (document.body.classList.contains('orange-theme')) {
            return {
                primary: '#ff8800',
                secondary: '#ff6600',
                accent: '#ff5500',
                scan: '#ff8800'
            };
        } else if (document.body.classList.contains('error-theme')) {
            return {
                primary: '#ff4444',
                secondary: '#ff3333',
                accent: '#ff0000',
                scan: '#ff4444'
            };
        } else if (document.body.classList.contains('success-theme')) {
            return {
                primary: '#44ff44',
                secondary: '#33ff33',
                accent: '#00ff00',
                scan: '#44ff44'
            };
        } else {
            return {
                primary: '#00ffff',
                secondary: '#00aaff',
                accent: '#0066ff',
                scan: '#00ffff'
            };
        }
    }

    // Seguir el mouse
    document.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    // Parpadeo aleatorio
    setInterval(() => {
        if (Math.random() > 0.85 && !isBlinking) {
            startBlink();
        }
    }, 4000);

    // Escaneo aleatorio
    setInterval(() => {
        /*
        if (Math.random() > 0.7 && !isScanning) {
            startScan();
        }
            */
    }, 6000);

    function startBlink() {
        isBlinking = true;
        blinkProgress = 0;
        
        const blinkDuration = 200;
        const blinkInterval = setInterval(() => {
            blinkProgress += 16.7 / blinkDuration;
            if (blinkProgress >= 1) {
                blinkProgress = 1;
                clearInterval(blinkInterval);
                setTimeout(() => {
                    isBlinking = false;
                }, 50);
            }
        }, 16.7);
    }

    function startScan() {
        isScanning = true;
        scanLineY = -10;
        
        const scanSpeed = 3;
        const scanInterval = setInterval(() => {
            scanLineY += scanSpeed;
            if (scanLineY > height + 10) {
                clearInterval(scanInterval);
                isScanning = false;
            }
        }, 16.7);
    }

    function drawEye() {
        const colors = getThemeColors();

        // Limpiar canvas
        ctx.clearRect(0, 0, width, height);

        // Calcular ángulo hacia el mouse
        const dx = mouse.x - eye.x;
        const dy = mouse.y - eye.y;
        const angle = Math.atan2(dy, dx);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Límites de movimiento para cada círculo
        const maxOffsetInner = eye.middleRadius - eye.innerRadius - 5;
        const maxOffsetMiddle = eye.outerRadius - eye.middleRadius - 10;

        // Calcular desplazamientos
        const innerOffsetDistance = Math.min(maxOffsetInner, distance / 8);
        const middleOffsetDistance = Math.min(maxOffsetMiddle, distance / 12);
        
        const innerOffsetX = Math.cos(angle) * innerOffsetDistance;
        const innerOffsetY = Math.sin(angle) * innerOffsetDistance;
        
        const middleOffsetX = Math.cos(angle) * middleOffsetDistance * 0.7;
        const middleOffsetY = Math.sin(angle) * middleOffsetDistance * 0.7;

        // Aplicar efecto de parpadeo
        const blinkScale = isBlinking ? 
            (blinkProgress < 0.5 ? 1 - blinkProgress * 2 : (blinkProgress - 0.5) * 2) : 1;

        // Círculo exterior (fijo)
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, eye.outerRadius * blinkScale, 0, Math.PI * 2);
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 4;
        ctx.shadowColor = colors.primary;
        ctx.shadowBlur = 15;
        ctx.stroke();

        // Círculo medio (se mueve)
        ctx.beginPath();
        ctx.arc(eye.x + middleOffsetX, eye.y + middleOffsetY, eye.middleRadius * blinkScale, 0, Math.PI * 2);
        ctx.strokeStyle = colors.secondary;
        ctx.lineWidth = 3;
        ctx.shadowColor = colors.secondary;
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Círculo interior (se mueve más)
        if (!isBlinking || blinkScale > 0.3) {
            ctx.beginPath();
            ctx.arc(eye.x + innerOffsetX, eye.y + innerOffsetY, eye.innerRadius * blinkScale, 0, Math.PI * 2);
            ctx.strokeStyle = colors.primary;
            ctx.lineWidth = 2;
            ctx.shadowColor = colors.primary;
            ctx.shadowBlur = 20;
            ctx.stroke();
        }

        // Línea de escaneo
        if (isScanning) {
            ctx.beginPath();
            ctx.moveTo(eye.x - eye.outerRadius, scanLineY);
            ctx.lineTo(eye.x + eye.outerRadius, scanLineY);
            ctx.strokeStyle = colors.scan;
            ctx.lineWidth = 2;
            ctx.shadowColor = colors.scan;
            ctx.shadowBlur = 25;
            ctx.stroke();

            // Efecto de desvanecimiento
            const gradient = ctx.createLinearGradient(
                eye.x - eye.outerRadius, scanLineY,
                eye.x + eye.outerRadius, scanLineY
            );
            gradient.addColorStop(0, 'transparent');
            gradient.addColorStop(0.2, colors.scan);
            gradient.addColorStop(0.8, colors.scan);
            gradient.addColorStop(1, 'transparent');
            
            ctx.strokeStyle = gradient;
            ctx.stroke();
        }

        // Efectos de partículas/energía alrededor del ojo
        drawEnergyParticles(colors);
        
        // Líneas de conexión entre círculos
        drawConnectionLines(innerOffsetX, innerOffsetY, middleOffsetX, middleOffsetY, colors);
    }

    function drawEnergyParticles(colors) {
        const time = Date.now() * 0.001;
        const particleCount = 8;
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2 + time;
            const distance = eye.outerRadius + 15;
            const x = eye.x + Math.cos(angle) * distance;
            const y = eye.y + Math.sin(angle) * distance;
            const size = 2 + Math.sin(time * 3 + i) * 1.5;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            
            // Convertir color hexadecimal a RGB para rgba
            const hex = colors.primary;
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.5 + Math.sin(time * 2 + i) * 0.3})`;
            ctx.shadowColor = colors.primary;
            ctx.shadowBlur = 10;
            ctx.fill();
        }
    }

    function drawConnectionLines(innerOffsetX, innerOffsetY, middleOffsetX, middleOffsetY, colors) {
        const time = Date.now() * 0.001;
        
        // Dibujar líneas de conexión entre los círculos
        ctx.beginPath();
        ctx.moveTo(eye.x + innerOffsetX, eye.y + innerOffsetY);
        ctx.lineTo(eye.x + middleOffsetX, eye.y + middleOffsetY);
        
        // Convertir color hexadecimal a RGB para rgba
        const hex = colors.primary;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.3 + Math.sin(time * 4) * 0.2})`;
        ctx.lineWidth = 1;
        ctx.shadowColor = colors.primary;
        ctx.shadowBlur = 5;
        ctx.stroke();
        
        // Líneas adicionales desde el centro hacia los círculos
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + time;
            const length = eye.outerRadius * 0.8;
            const endX = eye.x + Math.cos(angle) * length;
            const endY = eye.y + Math.sin(angle) * length;
            
            ctx.beginPath();
            ctx.moveTo(eye.x, eye.y);
            ctx.lineTo(endX, endY);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.2 + Math.sin(time * 2 + i) * 0.1})`;
            ctx.lineWidth = 0.5;
            ctx.shadowColor = colors.secondary;
            ctx.shadowBlur = 3;
            ctx.stroke();
        }
    }

    // Animación principal
    function animate() {
        drawEye();
        requestAnimationFrame(animate);
    }
    animate();

    // Redimensionar canvas automáticamente
    function handleResize() {
        width = canvas.width = container.clientWidth;
        height = canvas.height = container.clientHeight;
        
        // Actualizar radios del ojo
        eye.x = width / 2;
        eye.y = height / 2;
        eye.outerRadius = Math.min(width, height) * 0.3;
        eye.middleRadius = Math.min(width, height) * 0.18;
        eye.innerRadius = Math.min(width, height) * 0.06;
    }

    window.addEventListener("resize", handleResize);
    
    // Redimensionar cuando el panel se expande/contrae
    const expandBtn = document.getElementById('expandBtn');
    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            setTimeout(handleResize, 400);
        });
    }

    console.log('Sistema de autenticación ENCOM - Canvas con temas dinámicos inicializado.');
});