// =========================================
// CONFIGURACIÓN
// =========================================
const TELEFONO = "50587241362"; 
const NOMBRE_NEGOCIO = "Jiron Technology";
const VIDEO_ID = "11lGYAuYMhk"; // ID del último video

// =========================================
// 1. HORARIO DE APERTURA
// =========================================
function actualizarEstado() {
  const badge = document.getElementById('statusBadge');
  const texto = document.getElementById('statusText');
  if (!badge || !texto) return;

  const ahora = new Date();
  const dia = ahora.getDay(); 
  const hora = ahora.getHours();
  const minutos = ahora.getMinutes();
  const horaDecimal = hora + minutos / 60;

  const esDiaLaboral = dia >= 1 && dia <= 6;
  const esHoraLaboral = horaDecimal >= 9 && horaDecimal < 17;

  if (esDiaLaboral && esHoraLaboral) {
    badge.classList.remove('closed');
    texto.textContent = "ABIERTO AHORA (9:00 AM - 5:00 PM)";
  } else {
    badge.classList.add('closed');
    if (esDiaLaboral) {
      texto.textContent = "CERRADO (Abrimos a las 9:00 AM)";
    } else {
      texto.textContent = "CERRADO (Lunes a Sábado)";
    }
  }
}

// =========================================
// 2. COMPARTIR PÁGINA
// =========================================
function sharePage() {
  const shareData = {
    title: NOMBRE_NEGOCIO,
    text: 'Servicio Técnico Especializado en Somotillo. ¡Reparamos tu celular!',
    url: window.location.href,
  };

  if (navigator.share) {
    navigator.share(shareData).catch((err) => console.log('Error al compartir:', err));
  } else {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast("¡Enlace copiado al portapapeles!"))
      .catch(() => showToast("No se pudo copiar el enlace."));
  }
}

// =========================================
// 3. SELECCIÓN DE SERVICIOS
// =========================================
function selectService(servicio) {
  const mensaje = encodeURIComponent(`Hola ${NOMBRE_NEGOCIO}, me interesa el servicio de: ${servicio}. ¿Me pueden dar más información?`);
  window.open(`https://wa.me/${TELEFONO}?text=${mensaje}`, '_blank');
}

// =========================================
// 4. COTIZADOR RÁPIDO
// =========================================
let marcaSeleccionada = 'Samsung';

function selectBrand(element, marca) {
  document.querySelectorAll('#brandChips .chip').forEach(chip => chip.classList.remove('active'));
  element.classList.add('active');
  marcaSeleccionada = marca;
}

function enviarCotizacion() {
  const modeloInput = document.getElementById('modelInput');
  const modelo = modeloInput.value.trim();

  if (!modelo) {
    showToast("Por favor, escribe el modelo de tu celular.");
    modeloInput.focus();
    return;
  }

  const mensaje = encodeURIComponent(
    `Hola ${NOMBRE_NEGOCIO}, quiero cotizar una reparación para mi ${marcaSeleccionada} ${modelo}. ¿Me pueden ayudar?`
  );
  
  window.open(`https://wa.me/${TELEFONO}?text=${mensaje}`, '_blank');
}

// =========================================
// 5. NOTIFICACIONES (TOAST)
// =========================================
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  
  toast.textContent = message;
  toast.classList.add("show");
  
  clearTimeout(toast.timeoutId);
  toast.timeoutId = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// =========================================
// 6. REPRODUCTOR DE VIDEO INTELIGENTE
// =========================================
function cargarVideo() {
  const wrapper = document.getElementById('videoWrapper');
  if (!wrapper || wrapper.dataset.cargado === "true") return;

  // Insertamos el iframe
  wrapper.innerHTML = `
    <iframe 
      src="https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&rel=0" 
      title="Último Short de Jiron Technology" 
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
      allowfullscreen>
    </iframe>
  `;
  wrapper.dataset.cargado = "true";
  wrapper.style.cursor = 'default';
}

// =========================================
// 7. INICIALIZACIÓN Y OBSERVADORES
// =========================================
document.addEventListener('DOMContentLoaded', () => {
  // Año dinámico
  const yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Estado de apertura
  actualizarEstado();
  setInterval(actualizarEstado, 60000);

  // --- Lógica del Video ---
  const videoWrapper = document.getElementById('videoWrapper');
  
  if (videoWrapper) {
    // 1. Hover en PC (Mouse)
    const isDesktop = window.matchMedia('(hover: hover)').matches;
    if (isDesktop) {
      videoWrapper.addEventListener('mouseenter', cargarVideo);
    }

    // 2. Scroll en Móvil (Intersection Observer)
    // Detecta cuando el video aparece en pantalla al hacer scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          cargarVideo();
          observer.unobserve(videoWrapper); // Solo se carga una vez
        }
      });
    }, { threshold: 0.5 }); // Se activa cuando el 50% del video es visible

    observer.observe(videoWrapper);
  }
});