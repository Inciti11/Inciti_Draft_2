const initCinemaScroll = () => {
    const container = document.getElementById("cinema");
    const skyImg = document.querySelector(".sky-img");
    const backBazaar = document.querySelector(".back-bazaar");
    const splitLeft = document.querySelector(".splitframe-left");
    const splitRight = document.querySelector(".splitframe-right");
    const riverImg = document.querySelector(".river-img");
    const bridgeImg = document.querySelector(".bridge-img");
    const heroText = document.querySelector(".story-hero");
    const sightsSlider = document.querySelector(".sights-slider");
  
    if (!container) return;
  
    function handleScroll() {
      const rect = container.getBoundingClientRect();
      const totalScrollable = container.clientHeight - window.innerHeight;
      
      // Calcular progreso de 0.0 (inicio) a 1.0 (final del scroll)
      let progress = -rect.top / totalScrollable;
      progress = Math.max(0, Math.min(1, progress));
  
      // 1. El Puente en primer plano hace Zoom Out y desaparece hacia abajo
      const bridgeScale = 1 + progress * 2.5;
      const bridgeY = progress * 600;
      const bridgeOpacity = Math.max(0, 1 - progress * 2.2);
      bridgeImg.style.transform = `scale(${bridgeScale}) translateY(${bridgeY}px)`;
      bridgeImg.style.opacity = bridgeOpacity;
  
      // 2. El texto "Mostar City" se desvanece rápido
      const textOpacity = Math.max(0, 1 - progress * 3.5);
      const textTranslateY = -progress * 200;
      heroText.style.opacity = textOpacity;
      heroText.style.transform = `translateY(${textTranslateY}px)`;
  
      // 3. Los marcos Splitframe (izquierda y derecha) se separan hacia los lados
      const splitX = progress * 130;
      splitLeft.style.transform = `translateX(-${splitX}%)`;
      splitRight.style.transform = `translateX(${splitX}%)`;
  
      // 4. El Río Neretva se desplaza hacia abajo dejando ver el fondo
      const riverY = progress * 300;
      const riverOpacity = Math.max(0, 1 - progress * 1.8);
      riverImg.style.transform = `translateY(${riverY}px)`;
      riverImg.style.opacity = riverOpacity;
  
      // 5. El Bazar y el Fondo emergen con Zoom In
      const bazaarScale = 0.85 + progress * 0.3;
      backBazaar.style.transform = `scale(${bazaarScale})`;
  
      // 6. El Cielo hace un ligero Zoom para dar efecto 3D
      const skyScale = 1 + progress * 0.2;
      skyImg.style.transform = `scale(${skyScale})`;
  
      // 7. Muestra las tarjetas con información cuando el avance supera el 30%
      if (progress > 0.3) {
        sightsSlider.classList.add("visible");
      } else {
        sightsSlider.classList.remove("visible");
      }
    }
  
    // Escuchar evento de scroll en ventana
    window.addEventListener("scroll", handleScroll, { passive: true });
    
    // Ejecución inmediata para sincronizar estado
    handleScroll();
  };
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCinemaScroll);
  } else {
    initCinemaScroll();
  }