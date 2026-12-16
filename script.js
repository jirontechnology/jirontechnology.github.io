// =========================================
// CONFIGURACIÓN
// =========================================
const TELEFONO = "50587241362";
const NOMBRE_NEGOCIO = "Jiron Technology";

// Channel ID público (no es sensible, se obtiene de la URL del canal)
const YT_CHANNEL_ID = "UC5erxjbbQD8GbRzMkjlnSiA";

// Último video conocido como respaldo (si el RSS falla)
let VIDEO_ID = "11lGYAuYMhk";

// Proxies CORS para leer el RSS de YouTube (siempre el navegador bloquea XML directo)
const RSS_PROXIES = [
  (url) => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`,
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
];

// =========================================
// 1. HORARIO DE APERTURA
// =========================================
function actualizarEstado() {
  const badge = document.getElementById('statusBadge');
  const texto = document.getElementById('statusText');
  if (!badge || !texto) return;

  const ahora = new Date();
  const dia = ahora.getDay(); // 0 Domingo, 1 Lunes ... 6 Sábado
  const horaDecimal = ahora.getHours() + ahora.getMinutes() / 60;

  const esDiaLaboral = dia >= 1 && dia <= 6;
  const esHoraLaboral = horaDecimal >= 9 && horaDecimal < 17;

  if (esDiaLaboral && esHoraLaboral) {
    badge.classList.remove('closed');
    texto.textContent = "ABIERTO AHORA (9:00 AM - 5:00 PM)";
  } else {
    badge.classList.add('closed');
    texto.textContent = esDiaLaboral
      ? "CERRADO (Abrimos a las 9:00 AM)"
      : "CERRADO (Lunes a Sábado)";
  }
}

// =========================================
// 2. COMPARTIR PÁGINA
// =========================================
function sharePage() {
  const shareData = {
    title: NOMBRE_NEGOCIO,
    text: 'Servicio Técnico Especializado en Somotillo. ¡Reparamos tu celular!',
    url: window.location.href
  };

  if (navigator.share) {
    navigator.share(shareData).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast("¡Enlace copiado al portapapeles!"))
      .catch(() => showToast("No se pudo copiar el enlace."));
  } else {
    showToast("Tu navegador no permite compartir.");
  }
}

// =========================================
// 3. SELECCIÓN DE SERVICIOS
// =========================================
function selectService(servicio) {
  const mensaje = encodeURIComponent(
    `Hola ${NOMBRE_NEGOCIO}, me interesa el servicio de: ${servicio}. ¿Me pueden dar más información?`
  );
  window.open(`https://wa.me/${TELEFONO}?text=${mensaje}`, '_blank');
}

// =========================================
// 4. COTIZADOR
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
// 5. TOAST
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
  toast.timeoutId = setTimeout(() => toast.classList.remove("show"), 3000);
}

// =========================================
// 6. MINIATURA CON RESPALDO
// =========================================
function actualizarMiniatura(id) {
  const thumb = document.getElementById('videoThumb');
  if (!thumb) return;

  const calidades = [
    `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    `https://img.youtube.com/vi/${id}/mqdefault.jpg`
  ];
  let intento = 0;

  const probar = () => {
    thumb.src = calidades[intento];
  };

  thumb.onerror = () => {
    intento++;
    if (intento < calidades.length) {
      probar();
    } else {
      thumb.onerror = null; // Evita bucle infinito
    }
  };

  probar();
}

// =========================================
// 7. REPRODUCTOR DE VIDEO
// =========================================
function cargarVideo() {
  const wrapper = document.getElementById('videoWrapper');
  if (!wrapper || wrapper.dataset.cargado === "true") return;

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
// 8. OBTENER ÚLTIMO VIDEO (RSS + RESPALDOS)
// =========================================
async function obtenerUltimoVideo() {
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YT_CHANNEL_ID}`;

  for (const buildProxy of RSS_PROXIES) {
    try {
      const proxyUrl = buildProxy(feedUrl);
      const res = await fetch(proxyUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error("Respuesta no OK");

      const text = await res.text();
      let data;

      // Si es JSON (rss2json)
      try { data = JSON.parse(text); } catch { data = null; }

      if (data && data.status === "ok" && data.items && data.items.length > 0) {
        const link = data.items[0].link || "";
        const match = link.match(/(?:watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (match && match[1]) {
          VIDEO_ID = match[1];
          return actualizarVideoUI(VIDEO_ID);
        }
      }

      // Si es XML (allorigins)
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, "text/xml");
      const entry = xml.querySelector("entry");
      const linkEl = entry ? entry.querySelector("link[rel='alternate']") : null;
      const href = linkEl ? linkEl.getAttribute("href") : "";
      const match = href.match(/(?:watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      if (match && match[1]) {
        VIDEO_ID = match[1];
        return actualizarVideoUI(VIDEO_ID);
      }
    } catch (err) {
      console.warn("Proxy falló, probando siguiente...", err);
    }
  }

  // Si todo falla, usar el último video conocido
  console.warn("RSS falló, usando último video conocido.");
  actualizarVideoUI(VIDEO_ID);
}

function actualizarVideoUI(id) {
  actualizarMiniatura(id);
  const ytLink = document.getElementById('ytLink');
  if (ytLink) ytLink.href = `https://www.youtube.com/watch?v=${id}`;
}

// =========================================
// 9. INICIALIZACIÓN
// =========================================
document.addEventListener('DOMContentLoaded', () => {
  const yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  actualizarEstado();
  setInterval(actualizarEstado, 60000);

  // Primero mostrar miniatura con el ID conocido
  actualizarMiniatura(VIDEO_ID);

  // Luego intentar actualizar con el último video
  obtenerUltimoVideo().then(() => {
    const videoWrapper = document.getElementById('videoWrapper');
    if (!videoWrapper) return;

    const isDesktop = window.matchMedia('(hover: hover)').matches;
    if (isDesktop) {
      videoWrapper.addEventListener('mouseenter', cargarVideo);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          cargarVideo();
          observer.unobserve(videoWrapper);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(videoWrapper);
  });
});