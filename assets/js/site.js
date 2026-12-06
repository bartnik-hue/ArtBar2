    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const heroBackground = document.getElementById('hero-bg-video');

    function updateHeroMotion() {
      if (!heroBackground) return;
      if (reducedMotion.matches) {
        heroBackground.autoplay = false;
        heroBackground.pause();
      } else {
        heroBackground.autoplay = true;
        heroBackground.play().catch(() => {});
      }
    }

    updateHeroMotion();
    reducedMotion.addEventListener('change', updateHeroMotion);

    function keepDialogFocus(dialog) {
      if (!dialog) return;
      dialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const controls = Array.from(dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
        )).filter(control => control.getClientRects().length && control.tabIndex >= 0);
        const first = controls[0];
        const last = controls.at(-1);
        if (!first) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    }

    // ══════════════════════════════════════════════
    // PODGLĄD ZDJĘĆ Z SEKCJI O NAS
    // ══════════════════════════════════════════════
    const lightbox = document.getElementById('gallery-lightbox');
    keepDialogFocus(lightbox);
    const mainImg = document.getElementById('lb-main-image');
    const lbTitle = document.getElementById('lb-title');
    const lbCounter = document.getElementById('lb-counter');
    const lbSpinner = document.getElementById('lb-spinner');
    const thumbsTrack = document.getElementById('lb-thumbs-track');

    let currentIndex = 0;

    function renderThumbnails() {
      thumbsTrack.innerHTML = '';
      aboutPhotos.forEach((item, idx) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.setAttribute('aria-label', `Zdjęcie ${idx + 1}`);
        thumb.className = `w-14 h-10 sm:w-16 sm:h-11 shrink-0 rounded overflow-hidden cursor-pointer border transition-all ${idx === currentIndex ? 'border-[#FACB7D] ring-2 ring-[#FACB7D]/40 scale-105' : 'border-white/10 opacity-50 hover:opacity-100'}`;
        thumb.innerHTML = `<img src="${item.url}" alt="" class="w-full h-full object-cover" loading="lazy">`;
        thumb.addEventListener('click', () => {
          showSlide(idx);
        });
        thumbsTrack.appendChild(thumb);
      });
    }

    function showSlide(index) {
      if (!aboutPhotos.length) return;

      if (index < 0) index = aboutPhotos.length - 1;
      if (index >= aboutPhotos.length) index = 0;
      currentIndex = index;

      const item = aboutPhotos[currentIndex];

      // Animacja ładowania
      lbSpinner.classList.remove('hidden');
      mainImg.classList.add('opacity-0');

      mainImg.onload = () => {
        lbSpinner.classList.add('hidden');
        mainImg.classList.remove('opacity-0');
      };
      mainImg.src = item.url;

      lbTitle.textContent = 'Art Bar Solutions';
      
      const currentFormatted = String(currentIndex + 1).padStart(3, '0');
      const totalFormatted = String(aboutPhotos.length).padStart(3, '0');
      lbCounter.textContent = `${currentFormatted} / ${totalFormatted}`;

      // Zaktualizuj stan miniaturek
      const thumbs = thumbsTrack.children;
      Array.from(thumbs).forEach((t, i) => {
        if (i === currentIndex) {
          t.className = 'w-14 h-10 sm:w-16 sm:h-11 shrink-0 rounded overflow-hidden cursor-pointer border border-[#FACB7D] ring-2 ring-[#FACB7D]/40 scale-105 opacity-100';
          t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else {
          t.className = 'w-14 h-10 sm:w-16 sm:h-11 shrink-0 rounded overflow-hidden cursor-pointer border border-white/10 opacity-50 hover:opacity-100';
        }
      });
    }

    function openAboutGallery(index) {
      renderThumbnails();
      lightbox.classList.remove('hidden');
      showSlide(index);
      document.getElementById('lb-close-btn').focus({ preventScroll: true });
      document.body.style.overflow = 'hidden';
    }

    function closeGallery() {
      lightbox.classList.add('hidden');
      document.body.style.overflow = '';
      document.getElementById('about-slideshow-container').focus({ preventScroll: true });
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }

    // Event listenery dla przycisków w galerii
    document.getElementById('lb-close-btn')?.addEventListener('click', closeGallery);
    document.getElementById('lb-prev-btn')?.addEventListener('click', () => showSlide(currentIndex - 1));
    document.getElementById('lb-next-btn')?.addEventListener('click', () => showSlide(currentIndex + 1));

    // Obsługa klawiatury
    window.addEventListener('keydown', (e) => {
      if (!lightbox || lightbox.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeGallery();
      if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    });

    // Obsługa Fullscreen
    document.getElementById('lb-fullscreen-btn')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        lightbox.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    // Obsługa gestów dotykowych (Swipe na telefonie)
    let touchStartX = 0;
    lightbox?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox?.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) showSlide(currentIndex - 1); // swipe right -> poprzednie
        else showSlide(currentIndex + 1); // swipe left -> nastepne
      }
    }, { passive: true });

    // ════════════════════════════════════════════════════════════
    // DANE 8 DZIAŁÓW EKOSYSTEMU ARTBAR SOLUTIONS
    // ════════════════════════════════════════════════════════════
    const DEPARTMENTS = [
      {
        id: 'art',
        title: 'ART',
        subtitle: 'KREATYWNE KONCEPTY DLA MAREK I&nbsp;FESTIWALI',
        badge: 'Kreacja Wizualna i Scenografia',
        lineFrames: true,
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Nasz zespół <strong>artystów i&nbsp;designerów</strong> wymyśla projekty dla&nbsp;marek, buduje koncepty tematyczne oraz projektuje scenografie i&nbsp;dekoracje, które sprawiają, że&nbsp;goście wyjmują telefony, zanim dojdą do&nbsp;baru.
          </p>
          <p>
            Każda realizacja zaczyna się od&nbsp;pomysłu. Przekładamy go na&nbsp;projekt 3D i&nbsp;fotorealistyczne wizualizacje, więc efekt widzisz jeszcze przed produkcją: strefę, scenografię czy&nbsp;cały event. Potem sami wszystko wykonujemy i&nbsp;montujemy na&nbsp;miejscu. Wiele elementów powstaje ręcznie w&nbsp;naszym warsztacie, a&nbsp;jeden zespół prowadzi realizację od&nbsp;pierwszego szkicu aż po&nbsp;demontaż.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Koncepcję, nie tylko dekorację.',
            desc: 'Pomysł zbudowany wokół marki, motywu lub historii, którą chcesz opowiedzieć.'
          },
          {
            title: 'Pewność efektu.',
            desc: 'Projekt 3D i&nbsp;wizualizacje pokazują efekt, zanim powstanie pierwszy element.'
          },
          {
            title: 'Unikatowość.',
            desc: 'Projekty tworzone od&nbsp;zera, zamiast szablonowych rozwiązań.'
          },
          {
            title: 'Spójność.',
            desc: 'Bar, scenografia, oświetlenie i&nbsp;branding mówią jednym językiem.'
          },
          {
            title: 'Jednego partnera.',
            desc: 'Koncepcję, projekt, wykonanie i&nbsp;montaż zapewnia jedna firma, razem z&nbsp;infrastrukturą barową i&nbsp;techniką eventową.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <polygon class="cls-1" points="202.01 458.83 199.01 458.83 199.01 446.4 209.99 440.32 211.44 442.94 202.01 448.16 202.01 458.83"/>
            <rect class="cls-1" x="149.01" y="360.67" width="3" height="115.48" transform="translate(-287.1 339.55) rotate(-60)"/>
            <polygon class="cls-1" points="200.51 460.56 99 401.96 99 388.67 110.5 382.04 141.25 399.79 139.75 402.39 110.5 385.5 102 390.41 102 400.22 200.51 457.1 209.03 452.18 209.2 442.49 169.76 419.71 170.51 418.42 170.5 416.91 170.91 416.91 212.23 440.77 212 453.92 200.51 460.56"/>
            <rect class="cls-1" x="130.48" y="267.44" width="3" height="72.69" transform="translate(-197.09 266.2) rotate(-60)"/>
            <polygon class="cls-1" points="178.39 343.86 99 298.03 99 284.74 110.5 278.1 148.5 300.04 147 302.64 110.5 281.56 102 286.47 102 296.29 179.89 341.26 178.39 343.86"/>
            <rect class="cls-1" x="139" y="320.25" width="3" height="92.38"/>
            <polygon class="cls-1" points="161.25 425.48 159.75 422.89 169.01 417.54 169.01 337.74 172.01 337.74 172.01 419.28 161.25 425.48"/>
            <rect class="cls-1" x="159" y="331.8" width="3" height="92.38"/>
            <polygon class="cls-1" points="370.52 362.4 309.81 327.35 311.31 324.75 370.52 358.94 379.04 354.02 379.21 344.33 339.77 321.55 340.52 320.26 340.51 318.75 340.91 318.75 341.27 318.95 382.24 342.61 382.01 355.76 370.52 362.4"/>
            <polygon class="cls-1" points="330.92 327.53 330.52 327.53 330.52 326.02 329.77 324.73 339.02 319.38 339.02 308.74 342.02 308.74 342.02 321.75 340.91 321.75 330.92 327.53"/>
            <polygon class="cls-1" points="329.01 326.03 329.01 314.53 332.01 314.53 332.01 326.02 329.01 326.03"/>
            <rect class="cls-1" x="194.32" y="310.09" width="242.45" height="3" transform="translate(-113.53 199.55) rotate(-30)"/>
            <rect class="cls-1" x="419.98" y="247.45" width="8.09" height="3" transform="translate(-67.67 245.4) rotate(-30)"/>
            <polygon class="cls-1" points="212.06 383.83 209.06 383.83 209.06 372.71 208.25 371.63 203.26 365.08 104.34 235.17 99.56 228.59 101.98 226.83 106.75 233.38 210.64 369.82 212.06 371.71 212.06 383.83"/>
            <polygon class="cls-1" points="372.02 360.67 369.02 360.67 369.02 349.99 319.81 321.58 321.31 318.98 372.02 348.25 372.02 360.67"/>
            <rect class="cls-1" x="369.79" y="344.79" width="11.66" height="3" transform="translate(-120.72 225.24) rotate(-28.97)"/>
            <polygon class="cls-1" points="412.74 244.23 300.54 113.73 154.54 198.3 153.04 195.7 301.19 109.89 302 110.83 415.02 242.27 412.74 244.23"/>
            <path class="cls-1" d="M210.17,385.79l-6.94-9.12-103.96-136.52v-13.3l19.87-11.51v-11.42l10.63-6.23c.82-.55,10.15-6.59,19.58-4.26,5.21,1.29,9.41,4.87,12.47,10.64l.17.33v12.81l-23.68,13.04v-2.54c0-11.12-5.76-14.68-7.63-15.54l-9.31,5.33-19.12,11.07v10.56l100.68,132.22v-8.05l.75-.43,217.1-125.35,8.49,9.11-7.61,16.94-.42.24-211.1,121.97ZM205.95,375.29l5,6.58,208.4-120.41,6.39-14.24-5.51-5.91-5.61,3.23-208.68,120.49v10.26ZM130.39,208.89l.62.19c.4.12,9.22,2.97,10.22,16.15l17.77-9.78v-10.28c-2.62-4.79-6.1-7.75-10.35-8.8-8.36-2.08-17.15,3.79-17.24,3.85l-.08.05-9.19,5.38v7.97l8.25-4.72Z"/>
            <polygon class="cls-1" points="230.07 316.46 179.04 254.91 181.35 252.99 230.77 312.6 334.59 252.66 336.09 255.26 230.07 316.46"/>
            <polygon class="cls-1" points="180.94 229.36 179.44 226.76 284.67 166 336.48 226.5 334.2 228.46 284.01 169.84 180.94 229.36"/>
            <path class="cls-1" d="M273.52,256.74l-35.35-40.8,44.88-25.9,35.06,40.95-44.59,25.75ZM242.82,216.72l31.35,36.18,39.32-22.7-31.09-36.32-39.58,22.84Z"/>
            <polygon class="cls-1" points="345.77 249.67 344.27 247.07 348.2 244.8 343.88 239.77 346.16 237.81 352.83 245.6 345.77 249.67"/>
            <polygon class="cls-1" points="169.36 243.24 163.38 236.03 169.76 232.35 171.26 234.95 167.96 236.85 171.67 241.32 169.36 243.24"/>
            <path class="cls-1" d="M181.69,258.57h-12.68v-34.25h12.68v34.25ZM172.01,255.57h6.68v-28.25h-6.68v28.25Z"/>
            <path class="cls-1" d="M346.52,258.57h-12.68v-34.25h12.68v34.25ZM336.84,255.57h6.68v-28.25h-6.68v28.25Z"/>
            <rect class="cls-1" x="276.08" y="249.49" width="48.8" height="3" transform="translate(-85.24 183.89) rotate(-30)"/>
            <polygon class="cls-1" points="236.52 289.65 196.99 241.74 199.31 239.83 237.22 285.78 269.76 266.99 271.26 269.59 236.52 289.65"/>
            <path class="cls-1" d="M259.4,275.07c-20.78-22.92-40.22-10.14-41.04-9.59l-1.69-2.48c.22-.15,22.38-14.86,44.96,10.05l-2.22,2.02Z"/>
            <rect class="cls-1" x="87.15" y="96.04" width="118.16" height="3" transform="translate(-29.18 86.19) rotate(-30)"/>
            <rect class="cls-1" x="92.46" y="106.17" width="112.47" height="3" transform="translate(-33.92 88.78) rotate(-30)"/>
            <rect class="cls-1" x="107.5" y="138.48" width="3" height="67.73" transform="translate(-71.56 77.57) rotate(-29.99)"/>
            <polygon class="cls-1" points="138.25 225.62 138.25 225.61 141.25 225.61 138.25 225.62"/>
            <rect class="cls-1" x="115.95" y="132.59" width="3" height="68.8" transform="translate(-67.76 81.1) rotate(-30)"/>
            <g>
              <path class="cls-1" d="M209.55,68.62c-3.36,0-6.72-.76-9.34-2.27-2.78-1.61-4.32-3.83-4.32-6.26s1.51-4.61,4.25-6.19c5.19-3,13.35-2.98,18.57.04,2.78,1.61,4.32,3.83,4.32,6.26s-1.51,4.61-4.25,6.19h0c-2.58,1.49-5.9,2.24-9.23,2.24ZM209.38,54.68c-2.82,0-5.64.6-7.73,1.81-1.78,1.03-2.75,2.3-2.75,3.6s1.03,2.63,2.82,3.66c4.24,2.45,11.37,2.46,15.57.04h0c1.78-1.03,2.75-2.3,2.75-3.6s-1.03-2.63-2.82-3.66c-2.13-1.23-4.99-1.85-7.84-1.85Z"/>
              <path class="cls-1" d="M241.75,120.28h-3c0-13.27-11.84-26.43-16.43-31.03-.7,1.3-1.9,2.46-3.54,3.41-5.19,3-13.35,2.98-18.57-.04-1.77-1.02-3.04-2.3-3.73-3.72-4.51,3.57-16.3,14.52-16.3,31.37h-3c0-22.4,18.61-34.66,19.4-35.17l2.31-1.49v2.75c.02,1.31,1.04,2.64,2.82,3.66,4.23,2.45,11.36,2.47,15.56.04,1.8-1.04,2.77-2.33,2.76-3.63l-.05-3.4,2.54,2.26c.78.7,19.22,17.28,19.22,34.98Z"/>
              <path class="cls-1" d="M209.7,139.52c-8.19,0-16.41-1.81-22.67-5.42-6.28-3.61-9.77-8.51-9.84-13.79v-.2h3v.18c.06,4.16,3.02,8.15,8.34,11.21,11.64,6.72,30.5,6.76,42.03.1,5.33-3.08,8.24-7.09,8.18-11.29l3-.04c.07,5.34-3.37,10.28-9.68,13.93-6.15,3.55-14.24,5.33-22.36,5.33Z"/>
              <rect class="cls-1" x="195.89" y="60.14" width="3" height="26.29"/>
              <rect class="cls-1" x="220.04" y="60.14" width="3" height="26.29"/>
            </g>
            <path class="cls-1" d="M95.99,145.83c-1.35,0-2.82-.44-4.32-1.3-4.87-2.81-8.69-9.39-8.69-14.98,0-2.98,1.08-5.24,3.05-6.38,1.98-1.15,4.52-.95,7.13.56,4.87,2.81,8.69,9.39,8.69,14.98,0,2.98-1.08,5.24-3.05,6.38-.85.49-1.8.73-2.81.73ZM88.85,125.44c-.5,0-.94.11-1.32.32-1,.58-1.55,1.92-1.55,3.78,0,4.46,3.29,10.13,7.19,12.38,1.62.94,3.13,1.14,4.13.56,1-.58,1.55-1.92,1.55-3.78,0-4.46-3.29-10.13-7.19-12.38-1.02-.59-1.99-.89-2.82-.89Z"/>
          </svg>
        `,
        services: [
          'KREATYWNE KONCEPTY DLA MAREK I FESTIWALI',
          'PROJEKTOWANIE 3D I WIZUALIZACJE',
          'KONCEPTY TEMATYCZNE I MOODBOARDY',
          'SCENOGRAFIE EVENTOWE',
          'RĘCZNIE WYKONYWANE DEKORACJE',
          'BRANDING BARÓW I STREF POD IDENTYFIKACJĘ MARKI',
          'NEONY, PODŚWIETLANE LOGO I OŚWIETLENIE LED',
          'BRAMY WEJŚCIOWE I INSTALACJE PRZESTRZENNE',
          'ARANŻACJA LOKALI I OGRÓDKÓW SEZONOWYCH'
        ],
        scaleTitle: 'SKALA REALIZACJI',
        scale: [
          {
            title: 'MARKI',
            desc: 'Koncepcje stref i&nbsp;barów marek, aktywacje i&nbsp;stoiska, w&nbsp;których design wspiera sprzedaż i&nbsp;wizerunek.'
          },
          {
            title: 'STREFY TEMATYCZNE',
            desc: 'Kompleksowa aranżacja i&nbsp;produkcja stref tematycznych.'
          },
          {
            title: 'FESTIWALE I WYDARZENIA',
            desc: 'Pełna oprawa wizualna festiwali i&nbsp;eventów, w&nbsp;tym motyw przewodni, instalacje, oświetlenie i&nbsp;dekoracje w&nbsp;całej przestrzeni.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'BRIEF I POMYSŁ NA KONCEPCJĘ',
          'MOODBOARD, PROJEKT 3D I WIZUALIZACJE',
          'KOSZTORYS I AKCEPTACJA PROJEKTU',
          'WYKONANIE W WARSZTACIE',
          'TRANSPORT, MONTAŻ I DEMONTAŻ'
        ],
        photos: [
          'assets/images/dzialy/art-1.webp',
          'assets/images/dzialy/art-2.webp',
          'assets/images/dzialy/art-3.webp'
        ]
      },
      {
        id: 'bar',
        title: 'BAR',
        subtitle: 'KOMPLETNE STREFY BAROWE',
        modalSubtitle: 'KOMPLETNE STREFY BAROWE · OD KILKU BARÓW DO FESTIWALI',
        badge: 'Modułowa Infrastruktura Barowa',
        lineFrames: true,
        video: {
          src: 'assets/images/aktualnosci/bary-mds/bary-mds-video.mp4',
          poster: 'assets/images/aktualnosci/bary-mds/bary-mds-video-poster.webp',
          caption: '<strong>MDS Bar – Modular Design System.</strong> Nasz modułowy system barów eventowych.'
        },
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Stawiamy strefy barowe <strong>kompleksowo</strong>: od&nbsp;kilku barów na&nbsp;bankiet czy&nbsp;galę po&nbsp;realizacje na&nbsp;festiwalach dla&nbsp;kilkudziesięciu tysięcy gości. Podstawą jest <strong class="whitespace-nowrap">MDS&nbsp;(Modular&nbsp;Design&nbsp;System)</strong>, nasz autorski system barów modułowych. Sami go projektujemy, produkujemy i&nbsp;obsługujemy, od&nbsp;pierwszej koncepcji po&nbsp;montaż i&nbsp;obsługę na&nbsp;evencie.
          </p>
          <p>
            Bary budujemy z&nbsp;modułów w&nbsp;dowolne układy. Ta&nbsp;sama konstrukcja sprawdza się na&nbsp;kameralnym bankiecie i&nbsp;na&nbsp;masowym festiwalu, więc jakość jest zawsze taka sama, a&nbsp;aranżacja może być dowolna dzięki wymiennym grafikom. Pracujemy na&nbsp;własnych zasobach: barach, lodzie, namiotach, systemie sprzedaży i&nbsp;logistyce. Odpowiadamy za&nbsp;każdy etap realizacji.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Elastyczność.',
            desc: 'Bar o&nbsp;dowolnej długości i&nbsp;kształcie, dopasowany do&nbsp;przestrzeni i&nbsp;skali wydarzenia.'
          },
          {
            title: 'Szybkość.',
            desc: 'Sprawna logistyka oraz błyskawiczny montaż i&nbsp;demontaż oszczędzają czas na&nbsp;produkcji.'
          },
          {
            title: 'Personalizację.',
            desc: 'Nowoczesny wygląd, który łatwo oznakować grafiką marki albo dopasować do&nbsp;motywu eventu.'
          },
          {
            title: 'Funkcjonalność.',
            desc: 'W&nbsp;pełni wyposażone stanowiska z&nbsp;oświetleniem LED RGB, profesjonalnymi speedrackami i&nbsp;kompletną instalacją elektryczną.'
          },
          {
            title: 'Jednego partnera.',
            desc: 'Projekt, konstrukcję, technikę i&nbsp;obsługę barmańską zapewnia jedna firma.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-bar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <path class="cls-1" d="M111.22,211.43l-42.19-24.38L303.25,51.44l42.34,24.12L111.22,211.43ZM75.02,187.04l36.2,20.92,228.34-132.38-36.31-20.68L75.02,187.04Z"/>
            <rect class="cls-1" x="336.08" y="77.03" width="3" height="43.55"/>
            <rect class="cls-1" x="112.82" y="206.88" width="3" height="203.46"/>
            <polygon class="cls-1" points="199.36 310.76 197.16 309.6 197.85 308.27 196.36 308.27 196.36 297.71 199.36 297.71 199.36 310.76"/>
            <polygon class="cls-1" points="197.24 299.44 196.49 299.01 113.57 250.92 115.07 248.33 197.24 295.98 420.41 167.25 421.91 169.85 197.24 299.44"/>
            <polygon class="cls-1" points="196.66 332.57 196.2 297.73 199.2 297.69 199.59 327.41 419.34 200.19 419.65 169.41 337.58 122.31 115.07 250.92 113.57 248.33 337.57 118.85 422.67 167.68 422.33 201.93 421.59 202.36 196.66 332.57"/>
            <polygon class="cls-1" points="216.54 342.21 197.38 331.29 198.87 328.69 216.53 338.75 439.22 210.31 440.72 212.91 216.54 342.21"/>
            <rect class="cls-1" x="215.28" y="340.48" width="3" height="10.93"/>
            <polygon class="cls-1" points="216.78 353.14 196.63 341.46 196.62 329.99 199.62 329.99 199.63 339.73 216.78 349.67 438.47 221.62 438.47 212.5 420.11 202.38 421.56 199.75 441.47 210.73 441.47 223.35 216.78 353.14"/>
            <rect class="cls-1" x="196.65" y="340.6" width="3" height="118.23"/>
            <polygon class="cls-1" points="198.17 460.56 187.36 454.32 187.34 303.91 113.47 261.37 114.97 258.77 190.34 302.18 190.36 452.58 198.17 457.1 205.97 452.59 205.94 345.7 208.94 345.7 208.97 454.32 198.17 460.56"/>
            <rect class="cls-1" x="410.56" y="238.53" width="3" height="96.79"/>
            <polygon class="cls-1" points="412.05 337.05 401.32 330.77 401.32 243.88 404.32 243.88 404.32 329.05 412.07 333.58 419.94 329.07 419.67 233.22 422.67 233.21 422.95 330.8 412.05 337.05"/>
            <rect class="cls-1" x="118.64" y="373.99" width="75.14" height="3" transform="translate(-167.33 129.08) rotate(-30.12)"/>
            <polygon class="cls-1" points="115.1 401.08 113.7 398.42 115.12 401.07 115.1 401.08"/>
            <polygon class="cls-1" points="188.02 444.04 112.81 400.53 112.98 386.43 189.33 430.41 187.83 433.01 115.92 391.58 115.83 398.81 189.52 441.45 188.02 444.04"/>
            <polygon class="cls-1" points="114.3 412.06 93.77 400.05 93.77 200.22 96.77 200.22 96.77 398.33 114.34 408.61 122.98 403.83 124.44 406.45 114.3 412.06"/>
          </svg>
        `,
        services: [
          '<strong>MODUŁOWE BARY MDS</strong> – RÓŻNE KONFIGURACJE',
          '<strong>PODŚWIETLANE REGAŁY LED</strong> – PREZENTACJA PRODUKTU',
          '<strong>MEBLE I DEKORACJE</strong> – BUDOWA STREF CHILL',
          '<strong>KOMPLETNY SPRZĘT</strong> I STACJE BARMAŃSKIE',
          '<strong>WŁASNA FABRYKA LODU</strong> – ZAOPATRZENIE I PRZECHOWYWANIE',
          '<strong>SYSTEM SPRZEDAŻY</strong> Z FISKALIZACJĄ LIVE',
          '<strong>NAMIOTY</strong> – ZADASZENIA STREF BAROWYCH',
          '<strong>OBSŁUGA:</strong> BARMAŃSKA / KELNERSKA / MANAGERSKA',
          '<strong>KONCESJA NA ALKOHOL ABC</strong> I POMOC W UZYSKANIU ZEZWOLEŃ'
        ],
        scaleTitle: 'SKALA REALIZACJI',
        scale: [
          {
            badge: 'DO 1 000 OSÓB',
            title: 'EVENTY KAMERALNE I FIRMOWE',
            desc: 'Jeden lub kilka barów na&nbsp;gale, bankiety, konferencje i&nbsp;premiery marek.'
          },
          {
            badge: '1 000 – 8 000 OSÓB',
            title: 'KONCERTY · MASOWE WYDARZENIA',
            desc: 'Kilka rozbudowanych stref barowych, zaprojektowanych pod szybką obsługę tysięcy gości.'
          },
          {
            badge: '8 000 – 30 000+ OSÓB',
            title: 'FESTIWALE PLENEROWE',
            desc: 'Sieć stref barowych i&nbsp;własna logistyka dostaw: skala, z&nbsp;którą obsłużymy największe wydarzenia.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'KONCEPCJA I LICZBA PUNKTÓW BAROWYCH',
          'PROJEKT 3D I KOSZTORYS',
          'TRANSPORT I MONTAŻ',
          'SPRZEDAŻ I OBSŁUGA NA MIEJSCU',
          'DEMONTAŻ I RAPORT SPRZEDAŻY'
        ],
        photos: [
          'assets/images/dzialy/bar-1.webp',
          'assets/images/dzialy/bar-2.webp',
          'assets/images/dzialy/bar-3.webp'
        ]
      },
      {
        id: 'produkcja',
        title: 'PRODUKCJA',
        subtitle: 'KOMPLEKSOWA REALIZACJA EVENTÓW',
        modalSubtitle: 'KOMPLEKSOWA REALIZACJA EVENTÓW',
        badge: 'Kompleksowa Produkcja Wydarzeń',
        lineFrames: true,
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Bierzemy na siebie całą produkcję wydarzenia: od budżetu i planu terenu, przez technikę sceniczną, po ostatni demontaż. Organizator ma jednego partnera i jeden harmonogram.
          </p>
          <p>
            Zapewniamy scenę, oświetlenie, nagłośnienie i multimedia, dobrane do skali eventu i zgrane z resztą produkcji. Strefy barowe, lód, namioty i scenografię dostarczamy z własnych zasobów, a rysunki techniczne, harmonogramy i nadzór na miejscu prowadzi nasza kadra.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Jeden partner = cały event.',
            desc: 'Zamiast kilkunastu dostawców masz jednego partnera, który odpowiada za&nbsp;całość.'
          },
          {
            title: 'Kontrolę budżetu.',
            desc: 'Kosztorys, bieżące raportowanie i&nbsp;rozliczenie po&nbsp;evencie. Zanim ruszy montaż, event musi się zgadzać w&nbsp;Excelu.'
          },
          {
            title: 'Oszczędność na transporcie.',
            desc: 'Bary, namioty, lód i&nbsp;scenografia przyjeżdżają z&nbsp;jednego magazynu, w&nbsp;jednym zaplanowanym transporcie. Mniej kursów, mniej aut na&nbsp;terenie i&nbsp;niższe koszty logistyki.'
          },
          {
            title: 'Precyzyjne planowanie.',
            desc: 'Rysunki techniczne, plany terenu i&nbsp;harmonogramy, na&nbsp;których pracują wszystkie ekipy.'
          },
          {
            title: 'Sprawdzonych podwykonawców.',
            desc: 'Sieć zaufanych partnerów, z&nbsp;którymi realizowaliśmy już duże wydarzenia.'
          },
          {
            title: 'Spokój w dniu eventu.',
            desc: 'Koordynatorzy na&nbsp;miejscu reagują od&nbsp;razu, bo&nbsp;najlepsza produkcja to&nbsp;ta, której nie widać.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-produkcja" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <g>
              <polygon class="cls-1" points="240.95 434.7 237.95 434.7 237.95 269.65 238.7 269.21 437.17 154.68 438.67 157.28 240.95 271.38 240.95 434.7"/>
              <polygon class="cls-1" points="240.2 436 238.7 433.4 276.59 411.52 436.42 319.25 436.42 155.98 439.42 155.98 439.42 320.98 240.2 436"/>
              <path class="cls-1" d="M270.99,381.07v-38.78l44.51-25.69v38.78l-44.51,25.69ZM273.99,344.02v31.85l38.51-22.23v-31.85l-38.51,22.23Z"/>
              <path class="cls-1" d="M279.05,366.44v-18.84l28.37-16.38v18.84l-28.37,16.38ZM282.05,349.34v11.91l22.37-12.92v-11.91l-22.37,12.92Z"/>
              <path class="cls-1" d="M361.81,328.62v-38.77l44.51-25.71v38.78l-44.51,25.69ZM364.81,291.59v31.84l38.51-22.23v-31.85l-38.51,22.24Z"/>
              <path class="cls-1" d="M369.88,314v-18.84l28.37-16.38v18.84l-28.37,16.38ZM372.88,296.9v11.91l22.37-12.92v-11.91l-22.37,12.92Z"/>
              <g>
                <path class="cls-1" d="M370.53,244.7v-40.63l27.06-15.62v40.63l-27.06,15.62ZM373.53,205.8v33.7l21.06-12.16v-33.7l-21.06,12.16Z"/>
                <path class="cls-1" d="M379.04,228.83v-18.73l10.04-5.79v18.73l-10.04,5.79ZM382.04,211.84v11.8l4.04-2.33v-11.8l-4.04,2.33Z"/>
              </g>
              <g>
                <path class="cls-1" d="M279.71,297.13v-40.63l27.06-15.62v40.63l-27.06,15.62ZM282.71,258.23v33.7l21.06-12.16v-33.7l-21.06,12.16Z"/>
                <path class="cls-1" d="M288.22,281.26v-18.73l10.04-5.79v18.73l-10.04,5.8ZM291.22,264.27v11.8l4.04-2.33v-11.8l-4.04,2.33Z"/>
              </g>
              <rect class="cls-1" x="245.61" y="365.11" width="185.64" height="3" transform="translate(-137.97 218.36) rotate(-30)"/>
              <rect class="cls-1" x="246.16" y="222.65" width="185.05" height="3" transform="translate(-66.7 199.4) rotate(-30)"/>
              <polygon class="cls-1" points="240.2 293.69 238.7 291.09 246.79 286.42 247.09 286.12 247.32 286.12 437.17 176.51 438.67 179.11 431.37 183.32 431.37 183.96 430.26 183.97 240.2 293.69"/>
              <polygon class="cls-1" points="249.23 408.02 246.23 408.02 246.23 287.65 249.23 287.62 249.23 408.02"/>
              <polygon class="cls-1" points="431.16 302.98 428.16 302.98 428.16 182.61 431.16 182.58 431.16 302.98"/>
              <path class="cls-1" d="M417.32,333.75v-8.97c0-9.2,5.45-19.55,12.41-23.56l9.7-5.61v25.37l-22.11,12.77ZM436.42,300.81l-5.2,3.01c-6.01,3.47-10.91,12.87-10.91,20.96v3.77l16.11-9.3v-18.44Z"/>
              <path class="cls-1" d="M425.83,185.04c-1.41,0-2.73-.36-3.91-1.08-2.93-1.8-4.61-5.67-4.61-10.62v-7.19l.75-.47,21.36-12.28v25.29l-.75.46-7.31,4.22v.6h-1.16c-1.5.72-2.98,1.08-4.37,1.08ZM420.32,167.84v5.49c0,3.89,1.16,6.83,3.18,8.07,1.62.99,3.43.68,4.87.1v-.02l.89-.4s.05-.02.07-.03l.17-.09c.07-.04.14-.08.21-.12l6.71-3.88v-18.4l-16.11,9.27Z"/>
              <path class="cls-1" d="M237.95,295.02v-25.36l22.11-12.76v8.96c0,8.72-4.94,18.61-11.49,23.01l-.4.25c-.18.11-.35.22-.53.32l-9.69,5.59ZM240.95,271.39v18.44l5.2-3c.21-.12.41-.24.6-.37l.33-.33h.16c5.53-3.96,9.81-12.75,9.81-20.27v-3.77l-16.11,9.31Z"/>
              <path class="cls-1" d="M240.95,434.7h-3v-22.77l8.2-4.73c3.72-2.15,6.55-1.75,8.27-1.04,2.42,1,4.22,3.3,5.07,6.48.37,1.39.56,2.96.56,4.67v7.24l-15.72,9.07-1.5-2.6,14.22-8.21v-5.5c0-1.44-.16-2.76-.46-3.9-.6-2.25-1.78-3.84-3.32-4.48-1.57-.65-3.52-.35-5.62.87l-6.71,3.87v21.04Z"/>
              <polygon class="cls-1" points="240.2 436 238.7 433.4 242.83 431.02 244.34 433.61 240.2 436"/>
            </g>
            <g>
              <polygon class="cls-1" points="238.71 436 72.58 340.08 72.58 339.22 72.7 175.05 75.7 175.05 75.58 338.35 240.21 433.4 238.71 436"/>
              <polygon class="cls-1" points="240.95 434.7 237.95 434.7 237.95 271.38 73.45 176.35 74.95 173.75 240.95 269.64 240.95 434.7"/>
              <path class="cls-1" d="M150.11,347.69l-44.51-25.7v-38.78l44.51,25.7v38.78ZM108.61,320.26l38.51,22.23v-31.85l-38.51-22.23v31.85Z"/>
              <path class="cls-1" d="M142.04,333.06l-28.37-16.38v-18.84l28.37,16.38v18.84ZM116.67,314.95l22.37,12.92v-11.91l-22.37-12.92v11.91Z"/>
              <path class="cls-1" d="M207.86,381.03l-44.51-25.7v-38.78l44.51,25.7v38.78ZM166.35,353.6l38.51,22.23v-31.85l-38.51-22.23v31.85Z"/>
              <path class="cls-1" d="M199.79,366.4l-28.37-16.38v-18.84l28.37,16.38v18.84ZM174.42,348.29l22.37,12.92v-11.91l-22.37-12.92v11.91Z"/>
              <rect class="cls-1" x="155.27" y="302.59" width="3" height="146.85" transform="translate(-247.25 323.77) rotate(-60)"/>
              <rect class="cls-1" x="155.27" y="160.28" width="3" height="146.85" transform="translate(-124.01 252.62) rotate(-60)"/>
              <rect class="cls-1" x="155.27" y="149.17" width="3" height="190.96" transform="translate(-133.49 258.09) rotate(-60)"/>
              <polygon class="cls-1" points="83.85 322.09 80.85 322.09 80.85 201.71 83.85 201.69 83.85 322.09"/>
              <polygon class="cls-1" points="232.69 408.02 229.69 408.02 229.69 287.65 232.69 287.62 232.69 408.02"/>
              <path class="cls-1" d="M240.96,437.3l-22.11-12.76v-7.23c0-5.06,1.74-8.97,4.78-10.73,2.6-1.5,5.84-1.28,9.13.62l8.2,4.73v25.37ZM221.85,422.8l16.11,9.3v-18.44l-6.7-3.87c-2.35-1.36-4.47-1.57-6.13-.61-2.08,1.2-3.28,4.17-3.28,8.13v5.5Z"/>
              <path class="cls-1" d="M240.96,295.02l-9.7-5.6c-6.96-4.02-12.41-14.37-12.41-23.57v-8.96l22.11,12.76v25.37ZM221.85,262.08v3.76c0,8.09,4.89,17.5,10.91,20.97l5.2,3v-18.44l-16.11-9.3Z"/>
              <path class="cls-1" d="M86.16,204.14c-1.71,0-3.54-.54-5.39-1.6l-8.21-4.74.14-25.35,21.97,12.75v7.23c0,5.06-1.74,8.97-4.78,10.73-1.14.66-2.4.99-3.74.99ZM75.58,196.08l6.7,3.87c2.36,1.36,4.47,1.57,6.13.61,2.08-1.2,3.28-4.17,3.28-8.13v-5.5l-16-9.29-.11,18.43Z"/>
              <path class="cls-1" d="M94.68,352.85l-22.11-12.76v-25.37l9.7,5.6c6.96,4.02,12.41,14.37,12.41,23.57v8.96ZM75.58,338.35l16.11,9.3v-3.76c0-8.09-4.89-17.5-10.91-20.97l-5.2-3v18.44Z"/>
            </g>
            <polygon class="cls-1" points="239.64 272.25 238.89 271.81 94.75 188.59 96.25 186 239.64 268.78 437.17 154.68 438.67 157.28 239.64 272.25"/>
            <rect class="cls-1" x="362.1" y="27.3" width="3" height="171.6" transform="translate(83.92 371.51) rotate(-60.02)"/>
            <rect class="cls-1" x="58.88" y="116.32" width="229.05" height="3" transform="translate(-35.68 102.47) rotate(-29.99)"/>
            <rect class="cls-1" x="90.64" y="121.88" width="184.88" height="3" transform="translate(-37.16 108.08) rotate(-30)"/>
            <rect class="cls-1" x="236.74" y="206.23" width="184.88" height="3" transform="translate(-59.77 192.45) rotate(-30)"/>
            <rect class="cls-1" x="221.02" y="254.21" width="11.84" height="3" transform="translate(-97.46 147.75) rotate(-30)"/>
            <polygon class="cls-1" points="248.37 266.26 248.36 266.26 249.82 263.63 248.37 266.26"/>
            <polygon class="cls-1" points="227.95 255.96 227.91 255.94 100.83 182.57 102.33 179.97 229.41 253.34 227.95 255.96"/>
            <polygon class="cls-1" points="257.85 260.79 257.84 260.78 259.3 258.16 257.85 260.79"/>
            <polygon class="cls-1" points="259.1 260.03 249.57 254.53 251.05 251.92 260.6 257.43 259.1 260.03"/>
            <polygon class="cls-1" points="409.69 151.01 282.58 77.63 284.08 75.03 411.17 148.4 409.69 151.01"/>
            <path class="cls-1" d="M239.63,272.24l-22.23-12.83,7.79-4.5c8.02-4.63,19.78-5.09,26.77-1.05l9.75,5.63-22.09,12.75ZM223.41,259.41l16.23,9.37,16.09-9.29-5.25-3.03c-6.06-3.5-16.72-3.02-23.77,1.05l-3.29,1.9Z"/>
            <path class="cls-1" d="M418.83,168.79l-8.25-4.76c-3.3-1.91-5.12-4.62-5.12-7.64,0-3.53,2.53-7.01,6.94-9.55l6.29-3.63,22.24,12.78-22.09,12.81ZM418.69,146.66l-4.8,2.77c-3.46,2-5.44,4.53-5.44,6.96,0,1.93,1.25,3.67,3.62,5.04l6.75,3.9,16.1-9.33-16.23-9.33Z"/>
            <path class="cls-1" d="M272.02,79.99c-4.37,0-8.56-.91-11.75-2.75l-9.75-5.63,22.09-12.75,22.23,12.83-7.79,4.5c-4.36,2.51-9.82,3.8-15.02,3.8ZM256.52,71.61l5.25,3.03c6.05,3.5,16.72,3.02,23.77-1.05l3.29-1.9-16.23-9.37-16.09,9.29Z"/>
            <path class="cls-1" d="M93.56,187.9l-20.1-11.55.75-1.3-.75-1.3,19.96-11.43,8.25,4.76c3.3,1.91,5.12,4.62,5.12,7.64,0,3.53-2.53,7.01-6.94,9.55l-6.29,3.63ZM77.22,175.05l16.34,9.39,4.8-2.77c3.46-2,5.44-4.53,5.44-6.96,0-1.93-1.25-3.67-3.62-5.04l-6.75-3.9-16.2,9.28Z"/>
            <polygon class="cls-1" points="75.7 177.97 72.7 177.97 72.7 174.18 77.01 171.72 78.5 174.32 75.7 175.92 75.7 177.97"/>
            <polygon class="cls-1" points="439.42 160.91 436.42 160.91 436.42 156.85 432.77 154.75 434.26 152.15 439.42 155.12 439.42 160.91"/>
            <g>
              <path class="cls-1" d="M262.6,452.91c-5.96,0-9.8-4.77-9.8-12.14,0-6.3,2.76-13.64,7.39-19.64l2.38,1.83c-4.24,5.49-6.77,12.15-6.77,17.81s2.54,9.14,6.8,9.14c1.82,0,3.9-.65,6.01-1.87,7.9-4.56,14.32-15.63,14.32-24.67,0-5.18-2.17-8.57-5.79-9.06l.41-2.97c5.17.71,8.39,5.32,8.39,12.04,0,10-7.1,22.23-15.82,27.26-2.6,1.51-5.13,2.27-7.51,2.27Z"/>
              <path class="cls-1" d="M265.49,444.65c-1.08,0-2.09-.26-3-.78-2.1-1.21-3.25-3.63-3.25-6.82,0-3.74,1.62-8.08,4.34-11.61l2.38,1.83c-2.29,2.98-3.72,6.73-3.72,9.78,0,2.07.62,3.57,1.75,4.22,1.13.65,2.82.43,4.63-.61,4.27-2.47,7.88-8.68,7.88-13.58,0-1.25-.27-4.21-2.74-4.56l.42-2.97c3.28.47,5.32,3.35,5.32,7.53,0,6.03-4.12,13.14-9.38,16.17-1.61.93-3.18,1.4-4.63,1.4Z"/>
              <path class="cls-1" d="M267.29,437.44c-.7,0-1.36-.17-1.94-.5-1.33-.77-2.09-2.31-2.09-4.25v-12.61h3v12.61c0,.82.22,1.43.59,1.65.38.22,1.03.09,1.76-.33,2.09-1.21,3.86-4.25,3.86-6.64v-12.61h3v12.61c0,3.45-2.36,7.51-5.36,9.24-.95.55-1.92.83-2.82.83Z"/>
            </g>
            <path class="cls-1" d="M250.35,452.91c-5.95,0-9.79-4.77-9.79-12.14,0-2.82.54-5.83,1.61-8.94l2.84.97c-.96,2.79-1.44,5.47-1.44,7.97,0,5.72,2.54,9.14,6.79,9.14v3Z"/>
            <rect class="cls-1" x="249.52" y="449.91" width="13.77" height="3"/>
            <path class="cls-1" d="M105.33,362.18c-5.08,0-8.77-3.6-9.61-9.39l2.97-.43c.63,4.33,3.05,6.82,6.64,6.82,1.19,0,2.46-.27,3.78-.8l1.12,2.78c-1.68.67-3.33,1.02-4.9,1.02Z"/>
            <path class="cls-1" d="M93.08,362.18c-5.95,0-9.8-4.77-9.8-12.15,0-1.47.15-3.04.46-4.65l2.95.55c-.27,1.43-.41,2.81-.41,4.1,0,5.65,2.61,9.15,6.8,9.15v3Z"/>
            <rect class="cls-1" x="92.24" y="359.17" width="13.77" height="3"/>
            <g>
              <g>
                <polygon class="cls-1" points="416.74 329.92 416.74 329.9 419.74 329.9 416.74 329.92"/>
                <path class="cls-1" d="M416.08,364.53c-5.95,0-9.79-4.77-9.79-12.14,0-6.51,2.9-14.02,7.75-20.09l1.17.93h1.51s0,.53,0,.53l-.33.41c-4.37,5.47-7.09,12.45-7.09,18.22s2.54,9.14,6.79,9.14c1.83,0,3.91-.65,6.02-1.87,7.9-4.56,14.32-15.62,14.32-24.67,0-5.32-2.27-8.72-6.07-9.1l.14-1.44v-1.56s.15,0,.15,0c5.41.54,8.77,5.17,8.77,12.09,0,10-7.1,22.23-15.82,27.26-2.6,1.51-5.14,2.27-7.53,2.27Z"/>
                <path class="cls-1" d="M418.97,356.28c-1.08,0-2.09-.26-3-.78-2.1-1.21-3.25-3.63-3.25-6.82,0-3.74,1.62-8.08,4.34-11.61l2.38,1.83c-2.29,2.98-3.72,6.73-3.72,9.78,0,2.07.62,3.57,1.75,4.22,1.13.65,2.82.43,4.63-.61,4.27-2.47,7.88-8.68,7.88-13.58,0-1.25-.27-4.21-2.74-4.56l.42-2.97c3.28.47,5.32,3.35,5.32,7.53,0,6.03-4.12,13.14-9.38,16.17-1.61.93-3.18,1.4-4.63,1.4Z"/>
                <path class="cls-1" d="M420.77,349.07c-.7,0-1.36-.17-1.94-.5-1.32-.77-2.08-2.31-2.08-4.25v-12.84h3v12.84c0,.82.22,1.44.58,1.65.38.22,1.04.09,1.78-.33,2.08-1.21,3.85-4.25,3.85-6.64v-12.84h3v12.84c0,3.45-2.35,7.51-5.35,9.24-.96.55-1.93.83-2.84.83Z"/>
                <polygon class="cls-1" points="416.74 329.92 416.74 329.9 419.74 329.9 416.74 329.92"/>
              </g>
              <path class="cls-1" d="M403.84,364.53c-5.95,0-9.8-4.77-9.8-12.14,0-2.91.57-6.02,1.7-9.23l2.83,1c-1.02,2.89-1.53,5.66-1.53,8.24,0,5.72,2.54,9.14,6.8,9.14v3Z"/>
              <rect class="cls-1" x="403" y="361.53" width="13.77" height="3"/>
            </g>
            <polygon class="cls-1" points="239.46 436.43 235.94 434.4 237.44 431.81 239.46 432.97 242.14 431.42 243.64 434.02 239.46 436.43"/>
          </svg>
        `,
        services: [
          'ZARZĄDZANIE PROJEKTEM I PRODUKCJĄ EVENTU',
          'BUDŻETOWANIE, KOSZTORYSY I KONTROLA KOSZTÓW',
          'RYSUNKI TECHNICZNE I PLANY TERENU',
          'HARMONOGRAMY MONTAŻU, EVENTU I DEMONTAŻU',
          'KOORDYNACJA PODWYKONAWCÓW I DOSTAWCÓW',
          'LOGISTYKA, TRANSPORT I ZAPLECZE TECHNICZNE',
          'FORMALNOŚCI, ZGODY I BEZPIECZEŃSTWO',
          'KOORDYNACJA NA MIEJSCU W TRAKCIE EVENTU',
          'ROZLICZENIE I RAPORT PO REALIZACJI'
        ],
        scaleTitle: 'ZAKRES WSPÓŁPRACY',
        scale: [
          {
            title: 'WYBRANY OBSZAR',
            desc: 'Produkcja konkretnej części wydarzenia, takiej jak strefa gastronomiczna, VIP czy wystawiennicza, zgrana z&nbsp;resztą eventu.'
          },
          {
            title: 'PRODUKCJA TECHNICZNA',
            desc: 'Plany, harmonogramy i&nbsp;koordynacja ekip na&nbsp;terenie przy evencie, który organizujesz Ty lub Twoja agencja.'
          },
          {
            title: 'CAŁOŚCIOWA REALIZACJA',
            desc: 'Event od&nbsp;A do&nbsp;Z: od&nbsp;koncepcji i&nbsp;budżetu, przez produkcję, po&nbsp;rozliczenie. Festiwale, targi, wydarzenia marek.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'BRIEF, ZAŁOŻENIA I BUDŻET RAMOWY',
          'PLAN TERENU, RYSUNKI TECHNICZNE I HARMONOGRAM',
          'DOBÓR PODWYKONAWCÓW I KOSZTORYS',
          'MONTAŻ I KOORDYNACJA EVENTU',
          'DEMONTAŻ, ROZLICZENIE I RAPORT'
        ],
        teamTitle: 'KADRA ZARZĄDZAJĄCA',
        team: [
          {
            name: 'MATEUSZ HYCKI',
            role: 'Współzałożyciel',
            photo: 'assets/images/about/mateusz-hycki.webp',
            desc: 'Około 20 lat w&nbsp;branży barowej i&nbsp;alkoholowej, w&nbsp;tym 8 lat w&nbsp;eventach. Odpowiada za koncepcję, operacje i&nbsp;strefy barowe dla publiczności od&nbsp;1&nbsp;000 do ponad 30&nbsp;000 osób.',
            quote: 'Nie ma rzeczy niemożliwych…'
          },
          {
            name: 'DAMIAN ŁUKAWSKI',
            role: 'Współzałożyciel',
            photo: 'assets/images/about/damian-lukawski.webp',
            desc: 'Ponad 16 lat w&nbsp;gastronomii i&nbsp;eventach. Odpowiada za budżety, analitykę i&nbsp;kontrolę kosztów projektów.',
            quote: 'Zanim ruszy montaż, event musi się zgadzać w&nbsp;Excelu.'
          }
        ],
        photos: [
          'assets/images/dzialy/produkcja-1.webp',
          'assets/images/dzialy/produkcja-2.webp'
        ]
      },
      {
        id: 'logistyka',
        title: 'LOGISTYKA',
        subtitle: 'KOORDYNACJA · TRANSPORT · MAGAZYN',
        badge: 'Logistyka, Transport i Magazynowanie',
        lineFrames: true,
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Logistyka to niewidoczny kręgosłup każdego eventu. Bary, namioty, lód, scenografia i sprzęt muszą dotrzeć na miejsce o właściwej godzinie, we właściwej kolejności i bez blokowania pracy innych ekip.
          </p>
          <p>
            Wszystko planujemy i realizujemy sami. Infrastrukturę przechowujemy we własnym magazynie w Warszawie, przewozimy własnym transportem i rozładowujemy zgodnie z harmonogramem ustalonym z produkcją wydarzenia. Bary, zadaszenia, lód i dekoracje wyjeżdżają z jednego miejsca, więc zamiast kilku osobnych dostaw organizujemy jeden spójny transport. Działamy w całej Polsce.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Oszczędność na transporcie.',
            desc: 'Cała infrastruktura z jednego magazynu: mniej kursów, mniej aut na terenie, niższe koszty.'
          },
          {
            title: 'Punktualność.',
            desc: 'Dostawy i montaż zaplanowane co do godziny, zgrane z harmonogramem całego eventu.'
          },
          {
            title: 'Porządek na terenie.',
            desc: 'Zaplanowane okna rozładunku, drogi dojazdu i strefy składowania, bez korków przy bramie.'
          },
          {
            title: 'Pełne zaplecze przez cały event.',
            desc: 'Lód, towar i sprzęt docierają na bieżąco, tak event działały bez przerywania pracy.'
          },
          {
            title: 'Jednego koordynatora.',
            desc: 'Jedna osoba odpowiada za wszystkie wjazdy, dostawy i zjazdy naszej infrastruktury.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-logistyka" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <rect class="cls-1" x="377.24" y="274.93" width="16.88" height="3" transform="translate(-86.51 229.49) rotate(-29.95)"/>
            <polygon class="cls-1" points="193.89 388.89 193.89 266.36 194.64 265.93 445.28 121.22 446.78 123.82 196.89 268.09 196.89 383.7 220.73 369.93 222.23 372.53 193.89 388.89"/>
            <rect class="cls-1" x="249.71" y="324.45" width="100.41" height="3" transform="translate(-122.8 193.66) rotate(-30)"/>
            <path class="cls-1" d="M179.34,397.29v-109.65l17.55-10.13v109.65l-17.55,10.13ZM182.34,289.38v102.72l11.55-6.67v-102.72l-11.55,6.67Z"/>
            <polygon class="cls-1" points="124.91 427.85 121.91 427.85 121.93 377.12 128.51 333.39 182.34 302.31 182.34 395.56 173.6 400.61 172.1 398.01 179.34 393.83 179.34 307.5 131.26 335.26 124.91 377.46 124.91 427.85"/>
            <path class="cls-1" d="M406.54,274.84c-1.09,0-2.11-.26-3.02-.79-2.12-1.22-3.29-3.67-3.29-6.89,0-6.11,4.17-13.3,9.49-16.37,2.83-1.63,5.57-1.86,7.7-.62,2.12,1.22,3.29,3.67,3.29,6.89,0,6.11-4.17,13.29-9.49,16.37-1.62.94-3.21,1.41-4.68,1.41ZM414.4,252.4c-.94,0-2.04.34-3.18,1-4.33,2.5-7.99,8.81-7.99,13.77,0,2.1.63,3.63,1.79,4.29,1.15.67,2.87.44,4.7-.62,4.33-2.5,7.99-8.81,7.99-13.77,0-2.1-.63-3.63-1.79-4.3-.44-.25-.95-.38-1.52-.38Z"/>
            <path class="cls-1" d="M365.79,298.58l-2.25-1.99c1.63-1.84,2.96-4.12,3.75-6.4l2.84.97c-.91,2.65-2.45,5.28-4.33,7.42Z"/>
            <path class="cls-1" d="M235.03,373.87c-1.09,0-2.11-.26-3.02-.79-2.12-1.22-3.29-3.67-3.29-6.89,0-6.11,4.17-13.29,9.49-16.37,2.83-1.63,5.57-1.85,7.7-.62,2.12,1.22,3.29,3.67,3.29,6.89,0,6.1-4.17,13.29-9.49,16.37-1.62.94-3.21,1.41-4.68,1.41ZM242.89,351.42c-.94,0-2.04.34-3.18,1-4.33,2.5-7.99,8.81-7.99,13.77,0,2.1.63,3.63,1.79,4.3,1.15.67,2.87.44,4.7-.62,4.33-2.5,7.99-8.81,7.99-13.77,0-2.1-.63-3.63-1.79-4.3-.44-.25-.95-.38-1.52-.38Z"/>
            <g>
              <path class="cls-1" d="M402.61,286.07c-1.92,0-3.71-.46-5.3-1.37-3.76-2.17-5.83-6.6-5.83-12.49,0-11.53,8.18-25.63,18.23-31.44,5.18-2.99,10.12-3.43,13.91-1.24,3.76,2.17,5.83,6.6,5.83,12.49,0,11.53-8.18,25.63-18.23,31.44-3.01,1.74-5.94,2.61-8.61,2.61ZM418.32,241.16c-2.14,0-4.56.74-7.1,2.21-9.23,5.33-16.73,18.26-16.73,28.84,0,4.77,1.54,8.28,4.33,9.89,2.83,1.63,6.7,1.19,10.91-1.24,9.23-5.33,16.73-18.26,16.73-28.84,0-4.77-1.54-8.28-4.33-9.89-1.12-.65-2.4-.97-3.81-.97Z"/>
              <path class="cls-1" d="M352.99,314.69c-3.2,0-5.99-1.25-8-3.7h-.04l-.46-.63c-1.7-2.4-2.59-5.69-2.59-9.52,0-11.53,8.17-25.63,18.22-31.43,3.38-1.95,6.75-2.83,9.73-2.55l1.36.13v.1c5.37,1.19,8.64,6.25,8.64,13.58,0,11.54-8.18,25.64-18.24,31.44-3.02,1.74-5.97,2.6-8.64,2.6ZM346.79,308.4l.16.23c2.66,3.76,7.59,4.08,13.17.86,9.23-5.32,16.73-18.26,16.73-28.84,0-6.33-2.72-10.37-7.28-10.8l-.41-.04c-2.26-.09-4.87.65-7.54,2.19-9.22,5.32-16.72,18.26-16.72,28.84,0,3.07.65,5.68,1.89,7.56ZM356.95,303.47c-1.09,0-2.11-.26-3.02-.79-2.12-1.22-3.29-3.67-3.29-6.89,0-6.11,4.17-13.3,9.49-16.37,2.84-1.64,5.57-1.86,7.71-.62,2.12,1.22,3.29,3.67,3.29,6.9,0,1.6-.29,3.31-.87,5.09l-.03.48-.46.47-1.11-1.11.05.05-1.48-.03v-.39s.12-.22.12-.22c.52-1.54.78-3,.78-4.34,0-2.11-.63-3.63-1.79-4.3-1.15-.67-2.87-.44-4.71.62-4.33,2.5-7.99,8.81-7.99,13.77,0,2.1.63,3.63,1.79,4.29,1.15.67,2.87.44,4.7-.62,1.04-.61,2.05-1.43,3.01-2.43v-.91h1.5v1.47h1.53l-.02.03v1.5s-.86,0-.86,0c-1.14,1.2-2.37,2.18-3.65,2.93-1.63.94-3.22,1.41-4.69,1.41ZM370.1,291.26l-.02.04s.01-.03.02-.04ZM368.59,290.56l-.94-.94.94.94ZM367.4,289.94s0,.01-.01.02v-.02Z"/>
              <path class="cls-1" d="M231.1,385.09c-1.92,0-3.71-.46-5.3-1.37-3.76-2.17-5.83-6.6-5.83-12.49,0-11.53,8.18-25.63,18.23-31.44,5.18-2.99,10.12-3.43,13.91-1.24,3.76,2.17,5.83,6.6,5.83,12.49,0,11.53-8.18,25.63-18.23,31.44-3.01,1.74-5.94,2.61-8.61,2.61ZM246.81,340.18c-2.14,0-4.56.74-7.1,2.21-9.23,5.33-16.73,18.26-16.73,28.84,0,4.77,1.54,8.28,4.33,9.89,2.83,1.63,6.7,1.19,10.91-1.24,9.23-5.33,16.73-18.26,16.73-28.84,0-4.77-1.54-8.28-4.33-9.89-1.12-.65-2.4-.97-3.81-.97Z"/>
              <path class="cls-1" d="M147.51,433.36c-1.92,0-3.71-.46-5.3-1.37-3.76-2.17-5.83-6.6-5.83-12.49,0-11.53,8.18-25.63,18.23-31.44,5.18-2.99,10.12-3.43,13.91-1.24,3.76,2.17,5.83,6.6,5.83,12.49,0,11.53-8.18,25.63-18.23,31.44-3.01,1.74-5.94,2.61-8.61,2.61ZM163.21,388.45c-2.14,0-4.56.74-7.1,2.21-9.23,5.33-16.73,18.26-16.73,28.84,0,4.77,1.54,8.28,4.33,9.89,2.83,1.63,6.7,1.19,10.91-1.24,9.23-5.33,16.73-18.26,16.73-28.84,0-4.77-1.54-8.28-4.33-9.89-1.12-.65-2.41-.97-3.81-.97Z"/>
            </g>
            <g>
              <path class="cls-1" d="M391.1,281.11l-.2-.11c-1.92-1.14-3.44-2.95-4.42-5.24l2.76-1.18c.74,1.73,1.81,3.02,3.18,3.83l.18.1-1.5,2.6Z"/>
              <path class="cls-1" d="M419.33,263.18l-1.04-1.1,1.42.49-.38.61ZM418.91,262.76l-1.69-1.69.06-.1,1.62,1.79ZM418.27,262.12l-1.42-.49.36-.57,1.05,1.05Z"/>
              <polygon class="cls-1" points="368.22 268.35 368.22 268.34 371.22 268.34 368.22 268.35"/>
              <polygon class="cls-1" points="339.56 282.15 339.56 282.14 342.56 282.14 339.56 282.15"/>
              <polygon class="cls-1" points="345.73 310.99 345.72 310.99 345.72 307.99 345.73 310.99"/>
              <path class="cls-1" d="M341.54,309.75l-.21-.12c-1.97-1.17-3.49-2.98-4.45-5.26l2.77-1.16c.72,1.71,1.79,3,3.17,3.82l.17.09-1.45,2.63Z"/>
              <polygon class="cls-1" points="364.63 299.13 364.63 297.63 363.14 297.62 363.14 296.12 364.64 296.12 364.64 297.59 366.17 297.59 366.15 297.62 366.14 299.12 364.63 299.13"/>
              <polygon class="cls-1" points="369.77 291.74 368.66 290.63 368.71 290.68 367.23 290.65 367.24 290.26 367.4 289.94 368.57 290.54 368.53 290.5 368.62 290.54 370.26 290.54 370.24 290.63 370.23 291.27 369.77 291.74"/>
              <polygon class="cls-1" points="247.85 362.13 246.78 361.06 245.31 361.04 246.75 361.04 245.73 360.01 246.76 361.04 248.31 361.04 247.85 362.13"/>
              <path class="cls-1" d="M219.62,380.15l-.21-.12c-1.97-1.18-3.46-2.93-4.44-5.24l2.76-1.18c.73,1.72,1.8,3,3.18,3.82l.17.09-1.45,2.63Z"/>
              <path class="cls-1" d="M246.57,339.61c-.44-.6-.89-1.09-1.38-1.49l1.89-2.33c.7.57,1.33,1.24,1.92,2.06l-2.43,1.76Z"/>
              <polygon class="cls-1" points="242.71 369.53 242.71 368.03 241.22 368.02 241.22 366.52 242.72 366.52 242.72 367.99 244.25 367.99 244.23 368.02 244.22 369.52 242.71 369.53"/>
              <polygon class="cls-1" points="140.21 429.65 140.2 429.65 140.2 426.65 140.21 429.65"/>
              <path class="cls-1" d="M136.09,428.44l-.34-.2c-.73-.44-1.4-.97-2.01-1.6h-.01s-.16-.16-.16-.16c-.89-.97-1.63-2.12-2.19-3.44l2.76-1.17c.4.95.92,1.78,1.54,2.48l.11.11c.47.49.95.89,1.48,1.21l.32.18-1.5,2.6Z"/>
              <path class="cls-1" d="M164.49,410.1l-1.31-.74,1.38.57-.08.17ZM163.3,409.48l-1.44-.76.27-.42,1.17,1.17ZM163.16,409.41l-1.39-.57.08-.12,1.31.69Z"/>
            </g>
            <path class="cls-1" d="M151.44,422.13c-1.09,0-2.11-.26-3.02-.79-2.12-1.22-3.29-3.67-3.29-6.89,0-6.11,4.17-13.29,9.49-16.37,2.83-1.64,5.57-1.86,7.7-.62,2.12,1.22,3.29,3.67,3.29,6.89,0,6.11-4.17,13.29-9.49,16.37-1.62.94-3.21,1.41-4.68,1.41ZM159.3,399.68c-.94,0-2.04.34-3.18,1-4.33,2.5-7.99,8.81-7.99,13.77,0,2.1.63,3.63,1.79,4.3,1.15.66,2.87.44,4.7-.62,4.33-2.5,7.99-8.81,7.99-13.77,0-2.1-.63-3.63-1.79-4.3-.44-.25-.95-.38-1.52-.38Z"/>
            <path class="cls-1" d="M133.04,364.49l3.45-25.91,37.86-21.86v23.92l-41.31,23.85ZM139.27,340.44l-2.45,18.41,34.53-19.94v-16.99l-32.08,18.52Z"/>
            <polygon class="cls-1" points="140.73 329.74 138.63 327.59 178.38 288.81 106.84 246.97 108.35 244.38 183.3 288.21 140.73 329.74"/>
            <rect class="cls-1" x="160.18" y="360.43" width="13.58" height="3" transform="translate(-158.61 132) rotate(-30)"/>
            <rect class="cls-1" x="249.71" y="324.45" width="100.41" height="3" transform="translate(-122.8 193.66) rotate(-30)"/>
            <polygon class="cls-1" points="193.89 388.9 193.89 365.39 360.13 269.4 361.63 272 196.89 367.12 196.89 383.7 219.97 370.38 219.97 369.75 221.47 369.73 221.48 371.23 222.97 371.23 222.97 372.1 222.22 372.54 193.89 388.9"/>
            <polygon class="cls-1" points="124.89 377.57 121.92 377.12 128.25 335.11 71.21 302.14 72.71 299.54 131.52 333.54 124.89 377.57"/>
            <polygon class="cls-1" points="123.41 429.59 64.47 395.56 64.49 343.99 70.48 300.64 73.45 301.05 67.47 344.3 67.47 393.83 123.41 426.12 137.13 418.2 138.63 420.8 123.41 429.59"/>
            <rect class="cls-1" x="121.91" y="377.35" width="3" height="50.5"/>
            <polygon class="cls-1" points="125.82 371.44 65.51 336.62 70.48 300.64 73.45 301.05 68.75 335.04 123.5 366.64 128.4 334.1 131.37 334.55 125.82 371.44"/>
            <polygon class="cls-1" points="124.91 400.25 121.91 400.25 121.91 387.95 67.48 356.53 67.48 367.09 64.48 367.09 64.48 351.33 124.91 386.22 124.91 400.25"/>
            <path class="cls-1" d="M113.23,409.48l-37.08-21.41v-4.87c0-4.61-3.4-10.47-7.43-12.8l-3.49-2.02,1.5-2.6,3.49,2.02c5.01,2.89,8.93,9.65,8.93,15.4v3.14l31.08,17.94v-1.41c0-3.05,1.11-5.37,3.12-6.53,2.03-1.17,4.62-.97,7.3.58l3.5,2.02-1.5,2.6-3.5-2.02c-1.69-.97-3.25-1.19-4.3-.58-1.05.6-1.62,2-1.62,3.94v6.6Z"/>
            <rect class="cls-1" x="93.19" y="367.41" width="3" height="24.39" transform="translate(-281.4 271.81) rotate(-60)"/>
            <rect class="cls-1" x="93.19" y="375.43" width="3" height="24.39" transform="translate(-288.34 275.81) rotate(-60)"/>
            <rect class="cls-1" x="157.37" y="203.91" width="3" height="84.38" transform="translate(-133.71 260.38) rotate(-59.95)"/>
            <polygon class="cls-1" points="194.64 281.42 120.83 239.19 120.85 224.11 121.6 223.67 372.6 78.42 447.53 121.65 447.53 242.46 428.71 253.32 427.21 250.72 444.53 240.72 444.53 123.38 372.6 81.89 123.85 225.84 123.83 237.45 196.13 278.81 194.64 281.42"/>
            <polygon class="cls-1" points="72.72 302.15 71.22 299.55 80.64 294.11 106.49 244.56 121.66 236.98 123 239.66 108.7 246.8 82.67 296.7 82.16 296.7 72.72 302.15"/>
            <rect class="cls-1" x="109.22" y="278.48" width="3" height="66.9" transform="translate(-214.77 251.75) rotate(-59.98)"/>
            <polygon class="cls-1" points="72.99 304.41 70.02 304 70.58 299.92 73.96 297.97 75.46 300.57 73.35 301.78 72.99 304.41"/>
            <rect class="cls-1" x="137.96" y="425.22" width="3" height="6.85" transform="translate(-301.73 336.22) rotate(-60.15)"/>
            <rect class="cls-1" x="221.79" y="376.89" width="3" height="7.28" transform="translate(-217.91 383.68) rotate(-60.01)"/>
            <rect class="cls-1" x="343.66" y="306.52" width="3" height="7.17" transform="translate(-95.83 454.43) rotate(-60.06)"/>
            <rect class="cls-1" x="393.33" y="277.86" width="3" height="7.35" transform="translate(-46.36 482.77) rotate(-60.01)"/>
          </svg>
        `,
        services: [
          'KOORDYNACJA LOGISTYKI CAŁEGO EVENTU',
          'HARMONOGRAMY DOSTAW, MONTAŻU I DEMONTAŻU',
          'PLANY DOJAZDÓW I STREF ROZŁADUNKU',
          'WŁASNY TRANSPORT [np. BUSY I SAMOCHODY CIĘŻAROWE]',
          'WŁASNY MAGAZYN W WARSZAWIE',
          'PRZECHOWYWANIE INFRASTRUKTURY I MATERIAŁÓW',
          'DOSTAWY LODU I TOWARU W TRAKCIE EVENTU',
          'EKIPY MONTAŻOWE I ZAŁADUNKOWE',
          'REALIZACJE W CAŁEJ POLSCE'
        ],
        scaleTitle: 'SKALA REALIZACJI',
        scale: [
          {
            title: 'MAŁE EVENTY',
            desc: 'Jeden transport na ustaloną godzinę, sprawny montaż i szybki demontaż po wydarzeniu.'
          },
          {
            title: 'ŚREDNIE EVENTY',
            desc: 'Kilka kursów zsynchronizowanych z produkcją i bieżące dowozy w trakcie imprezy.'
          },
          {
            title: 'FESTIWALE',
            desc: 'Wielodniowa operacja z etapowym montażem, stałymi dostawami lodu i towaru oraz koordynacją ze wszystkimi ekipami na terenie.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'ANALIZA TERENU I WARUNKÓW DOJAZDU',
          'PLAN TRANSPORTU I OKIEN ROZŁADUNKU',
          'ZAŁADUNEK I TRANSPORT Z MAGAZYNU',
          'DOSTAWY NA BIEŻĄCO W TRAKCIE EVENTU',
          'DEMONTAŻ, ZAŁADUNEK I POWRÓT DO MAGAZYNU'
        ],
        photos: []
      },
      {
        id: 'namioty',
        title: 'NAMIOTY',
        subtitle: 'ZADASZONE STREFY PLENEROWE',
        badge: 'Profesjonalne Zadaszenia i Hale Namiotowe',
        lineFrames: true,
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Zadaszamy nasze strefy sami. Namioty stretch to naturalne przedłużenie barów MDS: chronią obsługę, sprzęt i gości przed słońcem i deszczem, a przy okazji nadają strefie charakter, którego nie da zwykły namiot.
          </p>
          <p>
            Elastyczne poszycie układamy w dynamiczne, organiczne kształty i dopasowujemy do terenu, układu barów i skali wydarzenia. Zadaszamy strefy barowe, strefy chill, VIP i backstage. Bar, namiot i montaż robi jedna ekipa, więc wszystko jest zgrane w jednym harmonogramie, bez czekania na kolejnego dostawcę.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Ochronę w każdych warunkach.',
            desc: 'Strefa działa w upale i w deszczu, a sprzedaż nie staje przez pogodę.'
          },
          {
            title: 'Efektowny wygląd.',
            desc: 'Płynne linie stretchu dobrze wyglądają na zdjęciach i wpisują się w scenografię eventu.'
          },
          {
            title: 'Elastyczny układ.',
            desc: 'Namiot dopasowany kształtem do terenu, ukształtowania placu i układu barów.'
          },
          {
            title: 'Jedną ekipę.',
            desc: 'Bar, zadaszenie, oświetlenie i montaż w jednym harmonogramie i w jednych rękach.'
          },
          {
            title: 'Szybki montaż.',
            desc: 'Lekka konstrukcja i doświadczona ekipa to krótki czas montażu i demontażu.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-namioty" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <g>
              <rect class="cls-1" x="354.2" y="228.38" width="3" height="122.23"/>
              <path class="cls-1" d="M257.5,408.17h-3c0-41.95,45.06-102.1,100.44-134.07,34.26-19.78,66.04-25.05,85.01-14.09,11.07,6.39,16.93,17.82,16.93,33.05h-3c0-14.1-5.33-24.63-15.43-30.45-18.04-10.41-48.7-5.15-82.01,14.09-54.56,31.5-98.94,90.48-98.94,131.47Z"/>
              <rect class="cls-1" x="265.28" y="103.21" width="3" height="185.01" transform="translate(-20.98 32.41) rotate(-6.69)"/>
              <path class="cls-1" d="M262.91,380.82l-2.76-1.17c18.84-44.48,15.94-91.49,15.91-91.96l-.21-3.07,2.55,1.73c.14.09,14.65,9.4,41-5.81,18.76-10.83,32.49-46.18,34.61-51.88l-99.17-123.88,2.34-1.88,100.22,125.19-.28.79c-.6,1.71-14.93,41.97-36.22,54.26-22.06,12.73-36.31,9.26-41.74,6.96.32,10.58.31,51.6-16.25,90.72Z"/>
              <path class="cls-1" d="M379.61,245.66c-15.24,0-25.09-16.31-25.21-16.52l2.58-1.53c.56.95,14,23.13,33.51,11.87,26.91-15.54,41.88-42.58,42.03-42.85l2.63,1.44c-.15.28-15.5,28.04-43.16,44.01-4.42,2.55-8.58,3.58-12.39,3.58Z"/>
            </g>
            <g>
              <rect class="cls-1" x="154.82" y="228.39" width="3" height="122.23"/>
              <path class="cls-1" d="M132.41,245.67c-3.82,0-7.97-1.02-12.39-3.58-27.66-15.97-43.01-43.73-43.16-44.01l2.63-1.44c.15.27,15.11,27.31,42.03,42.85,19.54,11.28,32.95-10.92,33.51-11.87l.12-.17,99.68-124.55,2.34,1.87-99.62,124.48c-.86,1.39-10.52,16.41-25.15,16.42Z"/>
              <path class="cls-1" d="M257.5,408.17h-3c0-41-44.38-99.98-98.94-131.48-33.32-19.24-63.97-24.5-82.01-14.09-10.09,5.83-15.43,16.36-15.43,30.45h-3c0-15.23,5.85-26.66,16.93-33.05,18.98-10.96,50.76-5.69,85.01,14.09,46.97,27.12,86.51,74.49,97.44,113.85V103.84h3v304.33Z"/>
              <path class="cls-1" d="M249.11,380.82c-16.57-39.12-16.57-80.14-16.25-90.72-5.42,2.3-19.68,5.78-41.74-6.96-21.29-12.29-35.62-52.55-36.22-54.26l2.83-.99c.14.41,14.56,40.92,34.89,52.66,26.35,15.21,40.86,5.9,41,5.81l2.53-1.69-.2,3.04c-.03.47-2.93,47.47,15.91,91.96l-2.76,1.17Z"/>
            </g>
            <path class="cls-1" d="M63.3,272.45l-2.31-1.91c18.6-22.45,15.72-72.58,15.69-73.08l-.06-.97,179.38-94.35,179.4,94.34-.06.97c-.03.5-2.92,50.63,15.69,73.08l-2.31,1.91c-18.12-21.87-16.78-66.81-16.42-74.21l-176.29-92.71-176.28,92.71c.35,7.4,1.7,52.34-16.42,74.21Z"/>
            <polygon class="cls-1" points="232.69 289.79 232.97 287.42 254.51 103.66 257.49 104.01 236.23 285.39 256 278.56 278.04 286.17 277.06 289.01 256 281.73 232.69 289.79"/>
          </svg>
        `,
        services: [
          'NAMIOTY STRETCH NA STREFY BAROWE',
          'ZADASZENIA STREF CHILL, VIP I BACKSTAGE',
          'ZADASZENIA BARÓW MDS W JEDNYM PROJEKCIE',
          'DOPASOWANIE KSZTAŁTU DO TERENU I UKŁADU',
          'MONTAŻ I DEMONTAŻ WŁASNĄ EKIPĄ',
          'OŚWIETLENIE I DEKORACJA ZADASZEŃ',
          'POSZYCIA WODOODPORNE',
          'PROJEKT UKŁADU NA PLANIE TERENU',
          'SERWIS TECHNICZNY W TRAKCIE EVENTU'
        ],
        scaleTitle: 'SKALA REALIZACJI',
        scale: [
          {
            title: 'POJEDYNCZE ZADASZENIE',
            subtitle: 'namiot S 7,5 × 10 m',
            desc: 'Namiot nad barem lub kameralną strefą chill na evencie firmowym czy w ogródku.'
          },
          {
            title: 'STREFY BAROWE I CHILL',
            subtitle: 'namiot M 10 × 15 m',
            desc: 'Kilka połączonych zadaszeń, które tworzą spójną strefę barową z miejscem do odpoczynku.'
          },
          {
            title: 'FESTIWALE',
            subtitle: 'namiot L 20 × 15 m lub łączenia mniejszych w jeden',
            desc: 'Zadaszenia wielu stref barowych i chilloutowych na całym terenie festiwalu.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'WIZJA LOKALNA LUB ANALIZA PLANU TERENU',
          'DOBÓR NAMIOTÓW I PROJEKT UKŁADU STREFY',
          'TRANSPORT I MONTAŻ RAZEM Z BARAMI',
          'SERWIS W TRAKCIE WYDARZENIA',
          'DEMONTAŻ I ZJAZD Z TERENU'
        ],
        photos: [
          'assets/images/dzialy/namioty-1.webp',
          'assets/images/dzialy/namioty-2.webp',
          'assets/images/dzialy/namioty-3.webp'
        ]
      },
      {
        id: 'fabryka-lodu',
        title: 'FABRYKA LODU',
        subtitle: 'LÓD HOSHIZAKI: PRODUKCJA, DOSTAWA',
        badge: 'Własna Fabryka Lodu Hoshizaki',
        lineFrames: true,
        leadTitle: 'ZAKRES OPERACYJNY',
        lead: `
          <p class="mb-4">
            Lód to paliwo każdej strefy barowej. Gdy go zabraknie, sprzedaż staje. Dlatego produkujemy go sami, we własnej fabryce opartej na maszynach Hoshizaki, światowym standardzie w profesjonalnej produkcji lodu.
          </p>
          <p class="mb-4">
            Kostka Hoshizaki jest krystalicznie czysta, twarda i topi się wolniej, więc drinki dłużej pozostają zimne i się nie rozwadniają. Lód produkujemy, pakujemy i dowozimy na event własnym transportem.
          </p>
          <p>
            Zaopatrujemy także największe wydarzenia w Polsce. Zapewniamy samochody chłodnie, pojemniki do przechowywania lodu na terenie i dostawy na bieżąco, w rytmie sprzedaży. W ofercie mamy też suchy lód do efektów scenicznych, koktajli i chłodzenia. Na naszych strefach barowych lodu nie zabraknie nawet w najgorętszy festiwalowy wieczór.
          </p>
        `,
        benefitsTitle: 'CO ZYSKUJESZ JAKO ORGANIZATOR',
        benefits: [
          {
            title: 'Ciągłość sprzedaży.',
            desc: 'Własna produkcja i dostawy na bieżąco, bez czekania na zewnętrznego dostawcę.'
          },
          {
            title: 'Jakość premium.',
            desc: 'Czysta, twarda kostka Hoshizaki, która lepiej wygląda w szkle i wolniej się topi.'
          },
          {
            title: 'Zaplecze chłodnicze.',
            desc: 'Samochody chłodnie i pojemniki do przechowywania, dzięki którym lód na terenie jest zawsze pod ręką.'
          },
          {
            title: 'Bezpieczeństwo.',
            desc: 'Higieniczna produkcja i pakowanie zgodnie z HACCP'
          },
          {
            title: 'Elastyczne ilości.',
            desc: 'Od kilku worków na bankiet po tony lodu na wielodniowy festiwal.'
          },
          {
            title: 'Jednego partnera.',
            desc: 'Lód, suchy lód, bary i obsługa w jednym harmonogramie.'
          }
        ],
        iconSvg: `
          <svg id="icon-svg-fabryka-lodu" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full text-[#FACB7D]">
            <defs>
              <style>
                .cls-1 {
                  fill: #facb7d;
                }
              </style>
            </defs>
            <g>
              <rect class="cls-1" x="352.83" y="290.05" width="3" height="75.69" transform="translate(-106.81 470.77) rotate(-60)"/>
              <polygon class="cls-1" points="388.6 422.49 385.6 422.49 385.6 345.95 451.89 307.68 453.39 310.27 388.6 347.68 388.6 422.49"/>
              <path class="cls-1" d="M387.1,424.22l-67.04-38.71v-77.42l67.04-38.71,67.04,38.71v77.41l-67.04,38.71ZM323.05,383.78l64.04,36.98,64.04-36.98v-73.94l-64.04-36.98-64.04,36.98v73.95Z"/>
            </g>
            <g>
              <rect class="cls-1" x="195.5" y="108.43" width="3" height="75.69" transform="translate(-28.18 243.73) rotate(-60)"/>
              <polygon class="cls-1" points="231.27 240.87 228.27 240.87 228.27 164.33 294.57 126.06 296.07 128.65 231.27 166.06 231.27 240.87"/>
              <path class="cls-1" d="M229.77,242.61l-67.04-38.71v-77.42l67.04-38.71,67.04,38.71v77.41l-67.04,38.71ZM165.73,202.17l64.04,36.98,64.04-36.98v-73.94l-64.04-36.98-64.04,36.98v73.95Z"/>
              <rect class="cls-1" x="187.41" y="114.5" width="45.41" height="3" transform="translate(-29.85 120.61) rotate(-30)"/>
              <polygon class="cls-1" points="189.7 204.33 175.84 196.33 175.84 165.19 178.84 165.19 178.84 194.6 191.2 201.73 189.7 204.33"/>
            </g>
            <rect class="cls-1" x="267.59" y="218.17" width="3" height="30.26" transform="translate(-67.54 349.58) rotate(-59.98)"/>
            <polygon class="cls-1" points="283.69 286.27 280.69 286.27 280.69 240.01 347 201.73 348.5 204.33 283.69 241.74 283.69 286.27"/>
            <polygon class="cls-1" points="296.06 310.28 294.56 307.68 346.25 277.85 346.25 203.9 294.56 174.07 296.06 171.47 349.25 202.17 349.25 279.58 296.06 310.28"/>
            <rect class="cls-1" x="215.15" y="233.3" width="3" height="30.28"/>
            <polygon class="cls-1" points="242.12 280.02 229.02 272.44 229.77 271.15 229.76 269.64 230.18 269.64 243.62 277.42 242.12 280.02"/>
            <g>
              <rect class="cls-1" x="195.5" y="274.92" width="3" height="75.69" transform="translate(-172.36 326.97) rotate(-60)"/>
              <polygon class="cls-1" points="231.27 407.37 228.27 407.37 228.27 330.82 294.57 292.55 296.07 295.15 231.27 332.56 231.27 407.37"/>
              <path class="cls-1" d="M229.77,409.1l-67.04-38.71v-77.42l67.04-38.71,67.04,38.71v77.41l-67.04,38.71ZM165.73,368.66l64.04,36.98,64.04-36.98v-73.94l-64.04-36.98-64.04,36.98v73.95Z"/>
              <rect class="cls-1" x="187.41" y="280.99" width="45.41" height="3" transform="translate(-113.1 142.92) rotate(-30)"/>
              <polygon class="cls-1" points="189.7 370.82 175.84 362.82 175.84 331.68 178.84 331.68 178.84 361.09 191.2 368.23 189.7 370.82"/>
            </g>
            <g>
              <rect class="cls-1" x="90.63" y="214.38" width="3" height="75.69" transform="translate(-172.36 205.88) rotate(-60)"/>
              <polygon class="cls-1" points="126.41 346.83 123.41 346.83 123.41 270.29 189.7 232.01 191.2 234.61 126.41 272.02 126.41 346.83"/>
              <polygon class="cls-1" points="124.91 348.56 57.86 309.85 57.86 232.43 124.91 193.73 191.95 232.45 191.95 278.7 188.95 278.7 188.95 234.18 124.91 197.19 60.86 234.17 60.86 308.12 124.91 345.09 163.49 322.82 164.99 325.42 124.91 348.56"/>
              <rect class="cls-1" x="82.54" y="220.45" width="45.41" height="3" transform="translate(-96.89 82.37) rotate(-30)"/>
              <polygon class="cls-1" points="84.83 310.29 70.97 302.28 70.97 271.14 73.97 271.14 73.97 300.55 86.33 307.69 84.83 310.29"/>
            </g>
            <polygon class="cls-1" points="427.17 385.95 425.67 383.35 438.03 376.22 438.03 346.81 441.03 346.81 441.03 377.95 427.17 385.95"/>
            <rect class="cls-1" x="405.26" y="274.91" width="3" height="45.41" transform="translate(-54.35 501.12) rotate(-60.01)"/>
          </svg>
        `,
        services: [
          'PRODUKCJA LODU NA MASZYNACH HOSHIZAKI',
          'KOSTKA KRYSTALICZNIE CZYSTA I WOLNO TOPNIEJĄCA',
          'LÓD KRUSZONY, SUCHY LÓD',
          'PAKOWANIE W WORKI 10 KG',
          'SAMOCHODY CHŁODNIE I DOSTAWY WŁASNYM TRANSPORTEM',
          'POJEMNIKI I ZAMRAŻARKI DO PRZECHOWYWANIA NA TERENIE',
          'DOWOZY NA BIEŻĄCO W TRAKCIE EVENTU',
          'HIGIENICZNA PRODUKCJA ZGODNA Z HACCP',
          'ZAMÓWIENIA DLA LOKALI I ORGANIZATORÓW'
        ],
        scaleTitle: 'SKALA REALIZACJI',
        scale: [
          {
            title: 'EVENTY KAMERALNE',
            subtitle: '[np. do 100 kg]',
            desc: 'Lód na bankiety, gale i imprezy firmowe, dostarczony na konkretną godzinę.'
          },
          {
            title: 'KONCERTY I PLENERY',
            subtitle: '[np. 100 kg – 1 t]',
            desc: 'Regularne dostawy dla kilku stref barowych w trakcie wydarzenia.'
          },
          {
            title: 'FESTIWALE',
            subtitle: '[np. ponad 1 t dziennie]',
            desc: 'Ciągłe dostawy chłodniami na wielodniowe festiwale, z zapasem w pojemnikach i zamrażarkach na terenie.'
          }
        ],
        workflowTitle: 'JAK DZIAŁAMY',
        workflow: [
          'SZACUNEK ZAPOTRZEBOWANIA NA PODSTAWIE LICZBY GOŚCI',
          'PLAN PRODUKCJI I HARMONOGRAM DOSTAW',
          'PRODUKCJA I PAKOWANIE W FABRYCE',
          'DOSTAWA CHŁODNIAMI I PRZECHOWYWANIE NA EVENCIE',
          'DOWOZY NA BIEŻĄCO'
        ],
        photos: []
      }
    ];// ════════════════════════════════════════════════════════════
    // SILNIK INTERAKTYWNEJ PRZESTRZENI 3D (DUAL-VARIANT ENGINE)
    // ════════════════════════════════════════════════════════════
    const stage = document.getElementById('radial-stage');
    const stageDimOverlay = document.getElementById('stage-dim-overlay');
    const nodesContainer = document.getElementById('radial-nodes-container');
    const wrapper = document.getElementById('radial-3d-wrapper');
    const centerTitle = document.getElementById('center-active-title');
    const centerHub = document.getElementById('center-hub');
    const orbitHorseshoeGroup = document.getElementById('orbit-horseshoe-group');
    const variantTitleText = document.getElementById('variant-title-text');
    const variantSubHint = document.getElementById('variant-sub-hint');

    // Wersja 3: Otwarty Łuk Podkowy (U-Shape Horseshoe Arc wokół logotypu)
    let currentViewMode = '3d'; // '3d' | 'grid'
    
    // Parametry geometryczne podkowy (kalibrowane na żywo suwakami)
    let customRadiusX = 555;
    let customRadiusY = 245;
    let customRadiusZ = 0;
    let customArcStartDeg = -47; // Prawa strona (góra od godz. 12:00 w prawo) - ART
    let customArcEndDeg = 228;  // Lewa strona (domknięcie z lewej góry) - FABRYKA LODU
    let customLogoDistance = 376; // Dystans X od środka logo dla węzłów ART i FABRYKA LODU (px)
    let customOrbitOffsetY = 40;  // Wycentrowanie względem środka logo
    let customArcDistribution = 95; // Wyrównanie fizyczne odstępów na elipsie (0-100%, 95% zalecane)
    let customFlankSpread = 20;   // Rozstaw boczny węzłów (Flanki L/P w %)
    let customBottomPinch = -40;  // Zbliżenie dolne węzłów (w %)
    let customTopSpread = 10;     // Rozstaw węzłów górnych ku koronie logo (w %)
    let customArcExtension = 22; // Kąt przedłużenia ramion ku górze logo z fadem (stopnie)
    let customCameraZoom = 3.5;  // Siła kinowego zoomu po kliknięciu kafelka (3.5x)
    let customOrbitStyle = 'animated'; // 'animated' | 'dashed' | 'solid'
    let customOrbitThickness = 2.5;    // Grubość w px
    let customOrbitOpacity = 100;      // Przezroczystość w % (0 - 100)
    let customIconStroke = 1.5;        // Grubość piktogramów w px

    let responsiveScale = 1;     // Dynamiczny współczynnik skalowania orbit i węzłów na mniejszych ekranach
    let radiusX = 555;
    let radiusY = 245;
    let radiusZ = 0;

    // Efekt subtelnej paralaksy 3D reagujący na kursor
    let mouseTiltX = 0;
    let mouseTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    // Tworzenie elementów DOM dla węzłów
    const nodeElements = [];

    function init3DNodes() {
      nodesContainer.innerHTML = '';
      nodeElements.length = 0;

      DEPARTMENTS.forEach((dept, idx) => {
        const itemEl = document.createElement('button');
        itemEl.type = 'button';
        itemEl.setAttribute('aria-label', dept.title);
        itemEl.setAttribute('aria-haspopup', 'dialog');
        itemEl.className = 'radial-node-item pointer-events-auto';
        itemEl.setAttribute('data-id', dept.id);
        itemEl.setAttribute('data-index', idx);

        itemEl.innerHTML = `
          <span class="radial-node-card" aria-hidden="true">
            <span class="icon-symbol-wrap">
              ${dept.iconSvg}
            </span>
          </span>
          <span class="node-label-box">
            <span class="node-title text-sm sm:text-base md:text-lg font-bold text-white tracking-wider uppercase leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] transition-colors" style="font-family: 'Montserrat', sans-serif;">
              ${dept.title}
            </span>
            <span class="node-description text-[8px] sm:text-[9.5px] text-[#FACB7D] font-bold tracking-[0.16em] uppercase mt-0.5 leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" style="font-family: 'Montserrat', sans-serif;">
              ${dept.subtitle}
            </span>
          </span>
        `;

        // Kliknięcie w węzeł otwiera kinowy portal
        itemEl.addEventListener('click', () => {
          openDeptModal(idx, itemEl);
        });

        // Hover podświetla w centrum
        itemEl.addEventListener('mouseenter', () => {
          if (centerTitle) centerTitle.textContent = dept.title;
          itemEl.classList.add('is-active');
        });
        itemEl.addEventListener('mouseleave', () => {
          itemEl.classList.remove('is-active');
        });

        nodesContainer.appendChild(itemEl);
        nodeElements.push(itemEl);
      });
    }

    // Wyznaczenie wymiarów adaptacyjnych podkowy i aktualizacja SVG szyny z fadem ku logo

    function updateDimensions() {
      if (!wrapper) return;
      const w = wrapper.clientWidth || window.innerWidth;
      const h = wrapper.clientHeight || window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;

      // Responsywny współczynnik proporcji orbity (baseline: ekran o szerokości >= 1320px)
      const availableWidth = w - 80;
      const baselineSpan = (customRadiusX || 555) * 2 + 160; // szerokość orbity wraz z przyciskami
      responsiveScale = Math.min(1, Math.max(0.42, availableWidth / baselineSpan));
      document.documentElement.style.setProperty('--responsive-scale', responsiveScale.toFixed(4));

      // Skalowanie logotypu i podpisu:
      // Przy w >= 1050px zachowujemy 100% bazowych wielkości.
      // Wraz ze zbliżaniem się do minimalnej szerokości podkowy (~768px, zanim menu przełączy się w układ mobilny),
      // napisy pod logiem są płynnie redukowane o 15%, by idealnie mieścić się w centrum i podchodzić blisko opisu przycisków.
      let logoScaleFactor = 1.0;
      let textScaleFactor = 1.0;
      if (w < 1050) {
        const prevFactor = Math.min(1, Math.max(0.68, w / 1050));
        const t = Math.min(1, Math.max(0, (1050 - w) / (1050 - 768)));
        logoScaleFactor = prevFactor * (1.0 + 0.45 * t);
        textScaleFactor = logoScaleFactor * (1.0 - 0.15 * t);
      }
      const baseLogoScale = (sLogoScale ? parseFloat(sLogoScale.value) : 1.70);
      const baseTitleSize = (sLogoTitleSize ? parseFloat(sLogoTitleSize.value) : 37.0);
      const baseSubtitleSize = 26.0;
      const baseSloganSize = (sLogoSloganSize ? parseFloat(sLogoSloganSize.value) : 15.0);

      document.documentElement.style.setProperty('--logo-scale', (baseLogoScale * logoScaleFactor).toFixed(3));
      document.documentElement.style.setProperty('--logo-title-size', (baseTitleSize * textScaleFactor).toFixed(2) + 'px');
      document.documentElement.style.setProperty('--logo-subtitle-size', (baseSubtitleSize * textScaleFactor).toFixed(2) + 'px');
      document.documentElement.style.setProperty('--logo-slogan-size', (baseSloganSize * textScaleFactor).toFixed(2) + 'px');

      // Fizyczne dopasowanie wysokości logotypu i marginesu bloku podpisu
      const centerLogoImg = document.querySelector('.center-logo-enlarged');
      if (centerLogoImg) {
        centerLogoImg.style.height = `${(256 * logoScaleFactor).toFixed(1)}px`;
        centerLogoImg.style.maxHeight = `${(256 * logoScaleFactor).toFixed(1)}px`;
        const textWrap = centerLogoImg.nextElementSibling;
        if (textWrap) {
          textWrap.style.marginTop = `${(14 * logoScaleFactor).toFixed(1)}px`;
        }
      }

      // Płynne unoszenie logotypu w górę poniżej 1320px:
      // Utrzymuje powiększone napisy pod logotypem idealnie w geometrycznym centrum orbity na wszystkich szerokościach ekranu
      let responsiveLift = 0;
      if (w < 1320) {
        if (w >= 1200) {
          const t = (1320 - w) / (1320 - 1200);
          responsiveLift = -32 * t;
        } else if (w >= 1050) {
          const t = (1200 - w) / (1200 - 1050);
          responsiveLift = -32 - 14 * t;
        } else if (w >= 780) {
          const t = (1050 - w) / (1050 - 780);
          responsiveLift = -46 - 40 * t;
        } else {
          const t = (780 - w) / (780 - 768);
          responsiveLift = -86 + 2 * t;
        }
      }
      document.documentElement.style.setProperty('--responsive-lift', `${responsiveLift.toFixed(1)}px`);

      const effectiveRadiusX = (customRadiusX || 555) * responsiveScale;
      const effectiveRadiusY = (customRadiusY || 245) * responsiveScale;
      const effectiveRadiusZ = (customRadiusZ || 20) * responsiveScale;
      const effectiveOffsetY = (customOrbitOffsetY || 40) * responsiveScale;

      radiusX = effectiveRadiusX;
      radiusY = effectiveRadiusY;
      radiusZ = effectiveRadiusZ;

      recalculateNodeParamPositions();

      // 1. Główny łuk podkowy między pierwszym a ostatnim przyciskiem
      const svgBase = document.getElementById('orbit-horseshoe-base');
      const svgDash = document.getElementById('orbit-horseshoe-dash');

      // 2. Przedłużenia z fadem do przezroczystości ku górze/środkowi logo
      const extLeftBase = document.getElementById('orbit-ext-left-base');
      const extLeftDash = document.getElementById('orbit-ext-left-dash');
      const extRightBase = document.getElementById('orbit-ext-right-base');
      const extRightDash = document.getElementById('orbit-ext-right-dash');

      // Konwersja kątów: startRad (prawa góra, -56 deg), endRad (lewa góra, 236 deg, obrót w prawo przez dół)
      const startRad = (customArcStartDeg * Math.PI) / 180;
      let endRad = (customArcEndDeg * Math.PI) / 180;
      while (endRad < startRad) endRad += 2 * Math.PI;
      const totalArc = endRad - startRad;

      // Generowanie ścieżki głównej podkowy
      if (svgBase && svgDash) {
        const numSamples = 40;
        let d = '';

        for (let s = 0; s <= numSamples; s++) {
          const t = s / numSamples;
          const a = startRad + t * totalArc;
          const px = cx + Math.cos(a) * radiusX;
          const py = cy + Math.sin(a) * radiusY + effectiveOffsetY;
          if (s === 0) {
            d += `M ${px.toFixed(1)} ${py.toFixed(1)}`;
          } else {
            d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
          }
        }

        svgBase.setAttribute('d', d);
        svgDash.setAttribute('d', d);
      }

      // Generowanie prawego przedłużenia (od prawego przycisku startRad w górę ku logo z fadem)
      const extSpanDeg = customArcExtension || 22;
      const extRad = (extSpanDeg * Math.PI) / 180;

      if (extRightBase && extRightDash) {
        const numSamples = 16;
        let dRight = '';
        for (let s = 0; s <= numSamples; s++) {
          const t = s / numSamples;
          // Od startRad (-56 deg) w górę ku szczytowi: kąt maleje w stronę -90 deg
          const a = startRad - t * extRad;
          const px = cx + Math.cos(a) * radiusX;
          const py = cy + Math.sin(a) * radiusY + effectiveOffsetY;
          if (s === 0) {
            dRight += `M ${px.toFixed(1)} ${py.toFixed(1)}`;
          } else {
            dRight += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
          }
        }
        extRightBase.setAttribute('d', dRight);
        extRightDash.setAttribute('d', dRight);
      }

      // Generowanie lewego przedłużenia (od lewego przycisku endRad w górę ku logo z fadem)
      if (extLeftBase && extLeftDash) {
        const numSamples = 16;
        let dLeft = '';
        for (let s = 0; s <= numSamples; s++) {
          const t = s / numSamples;
          // Od endRad (236 deg) w górę ku szczytowi: kąt rośnie w stronę 270 deg
          const a = endRad + t * extRad;
          const px = cx + Math.cos(a) * radiusX;
          const py = cy + Math.sin(a) * radiusY + effectiveOffsetY;
          if (s === 0) {
            dLeft += `M ${px.toFixed(1)} ${py.toFixed(1)}`;
          } else {
            dLeft += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
          }
        }
        extLeftBase.setAttribute('d', dLeft);
        extLeftDash.setAttribute('d', dLeft);
      }

      // Zastosowanie wybranego typu linii (animowana, przerywana, ciągła) oraz grubości
      applyOrbitAppearance();
    }

    function applyOrbitAppearance() {
      const svgBase = document.getElementById('orbit-horseshoe-base');
      const svgDash = document.getElementById('orbit-horseshoe-dash');
      const extLeftBase = document.getElementById('orbit-ext-left-base');
      const extLeftDash = document.getElementById('orbit-ext-left-dash');
      const extRightBase = document.getElementById('orbit-ext-right-base');
      const extRightDash = document.getElementById('orbit-ext-right-dash');

      const thickness = customOrbitThickness || 2.5;
      const baseThickness = Math.max(0.5, thickness * 0.8);
      const dashThickness = thickness;

      // 1. Grubość linii SVG
      if (svgBase) svgBase.setAttribute('stroke-width', baseThickness.toString());
      if (extLeftBase) extLeftBase.setAttribute('stroke-width', baseThickness.toString());
      if (extRightBase) extRightBase.setAttribute('stroke-width', baseThickness.toString());

      if (svgDash) svgDash.setAttribute('stroke-width', dashThickness.toString());
      if (extLeftDash) extLeftDash.setAttribute('stroke-width', dashThickness.toString());
      if (extRightDash) extRightDash.setAttribute('stroke-width', dashThickness.toString());

      // 2. Klasa stylu wizualnego (animowana, statyczna przerywana, ciągła)
      const dashElements = [svgDash, extLeftDash, extRightDash];
      dashElements.forEach(el => {
        if (!el) return;
        el.classList.remove('orbit-style-animated', 'orbit-style-dashed', 'orbit-style-solid');
        if (customOrbitStyle === 'animated') {
          el.classList.add('orbit-style-animated');
        } else if (customOrbitStyle === 'dashed') {
          el.classList.add('orbit-style-dashed');
        } else if (customOrbitStyle === 'solid') {
          el.classList.add('orbit-style-solid');
        }
      });

      // W przypadku linii ciągłej, szyna bazowa może być nieco bardziej wyrazista
      if (svgBase) {
        svgBase.style.opacity = (customOrbitStyle === 'solid') ? '0.45' : '1';
      }

      // 3. Przezroczystość całej grupy orbity (podkowa + przedłużenia do logo)
      const orbitGroup = document.getElementById('orbit-horseshoe-group');
      if (orbitGroup) {
        const opVal = (typeof customOrbitOpacity === 'number') ? (customOrbitOpacity / 100) : 1;
        orbitGroup.style.opacity = opVal.toFixed(2);
      }
    }

    let isPortalTransitioning = false;
    let cameraZoom = 1;
    let targetCameraZoom = 1;
    let mouseFactor = 1;
    let targetMouseFactor = 1;

    // ════════════════════════════════════════════════════════════
    // OBLICZANIE FIZYCZNYCH ODSTĘPÓW I PARAMETRÓW T NA PODKOWIE (8 DZIAŁÓW)
    // Łączy wyrównanie łukowe (Arc-length Parameterization) z dedykowanymi wagami
    // dla flank bocznych (L/P), dołu podkowy oraz węzłów górnych przy logo.
    // ════════════════════════════════════════════════════════════
    const nodeTValues = [];

    function recalculateNodeParamPositions() {
      const flank = (customFlankSpread || 0) / 100;
      const bottom = (customBottomPinch || 0) / 100;
      const top = (customTopSpread || 0) / 100;
      const alpha = (typeof customArcDistribution === 'number' ? customArcDistribution : 85) / 100;

      // 5 odstępów między 6 węzłami:
      // 0: ART -> BAR (Góra L -> Flanka L)
      // 1: BAR -> PRODUKCJA (Flanka L -> Dół L)
      // 2: PRODUKCJA -> LOGISTYKA (Dno podkowy środek)
      // 3: LOGISTYKA -> NAMIOTY (Dół P -> Flanka P)
      // 4: NAMIOTY -> FABRYKA LODU (Flanka P -> Góra P)
      const w = [
        Math.max(0.15, 1.0 + top),
        Math.max(0.15, 1.0 + flank),
        Math.max(0.15, 1.0 - bottom * 0.7),
        Math.max(0.15, 1.0 + flank),
        Math.max(0.15, 1.0 + top)
      ];

      let sum = 0;
      const cSum = [0];
      for (let k = 0; k < w.length; k++) {
        sum += w[k];
        cSum.push(sum);
      }

      // Tablica dystansów na elipsie (Arc-length Parameterization)
      const SAMPLES = 80;
      const lut = [0];
      let totalLength = 0;
      const startRad = (customArcStartDeg * Math.PI) / 180;
      let endRad = (customArcEndDeg * Math.PI) / 180;
      while (endRad < startRad) endRad += 2 * Math.PI;
      const totalArc = endRad - startRad;

      const rX = radiusX || 555;
      const rY = radiusY || 245;

      for (let s = 1; s <= SAMPLES; s++) {
        const uPrev = (s - 1) / SAMPLES;
        const uCurr = s / SAMPLES;
        const aPrev = startRad + uPrev * totalArc;
        const aCurr = startRad + uCurr * totalArc;
        const xPrev = Math.cos(aPrev) * rX;
        const yPrev = Math.sin(aPrev) * rY;
        const xCurr = Math.cos(aCurr) * rX;
        const yCurr = Math.sin(aCurr) * rY;
        totalLength += Math.hypot(xCurr - xPrev, yCurr - yPrev);
        lut.push(totalLength);
      }

      function arcLengthToU(frac) {
        if (frac <= 0) return 0;
        if (frac >= 1) return 1;
        const targetS = frac * totalLength;
        let low = 0, high = SAMPLES;
        while (low < high - 1) {
          const mid = (low + high) >> 1;
          if (lut[mid] <= targetS) low = mid;
          else high = mid;
        }
        const s0 = lut[low], s1 = lut[high];
        const tSub = (s1 > s0) ? (targetS - s0) / (s1 - s0) : 0;
        return (low + tSub) / SAMPLES;
      }

      nodeTValues.length = 0;
      for (let i = 0; i < DEPARTMENTS.length; i++) {
        const f = cSum[i] / sum;
        const uArc = arcLengthToU(f);
        const u = (1 - alpha) * f + alpha * uArc;
        nodeTValues.push(Math.max(0, Math.min(1, u)));
      }
    }

    function getNodeParamT(index, count) {
      if (nodeTValues[index] !== undefined) {
        return nodeTValues[index];
      }
      return index / (count - 1);
    }

    // Pętla renderowania sceny 3D (60/120 FPS requestAnimationFrame)
    function renderLoop() {
      // Na urządzeniach mobilnych (< 768px) scena 3D jest ukryta — oszczędzamy zasoby baterii i GPU
      if (window.innerWidth < 768) {
        requestAnimationFrame(renderLoop);
        return;
      }

      // Płynna, ciągła interpolacja zoomu kamery
      const zoomDiff = targetCameraZoom - cameraZoom;
      if (Math.abs(zoomDiff) > 0.0005) {
        cameraZoom += zoomDiff * 0.08;
      } else {
        cameraZoom = targetCameraZoom;
        if (targetCameraZoom === 1 && isPortalTransitioning) {
          isPortalTransitioning = false;
          if (nodesContainer) nodesContainer.style.pointerEvents = '';
        }
      }

      // Płynna interpolacja współczynnika paralaksy
      mouseFactor = reducedMotion.matches ? 0 : mouseFactor + (targetMouseFactor - mouseFactor) * 0.06;

      // Subtelna paralaksa perspektywy myszy
      currentTiltX += (mouseTiltX * mouseFactor - currentTiltX) * 0.075;
      currentTiltY += (mouseTiltY * mouseFactor - currentTiltY) * 0.075;

      stage.style.transform = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) scale3d(${cameraZoom.toFixed(4)}, ${cameraZoom.toFixed(4)}, ${cameraZoom.toFixed(4)})`;

      const count = DEPARTMENTS.length;
      const startRad = (customArcStartDeg * Math.PI) / 180;
      let endRad = (customArcEndDeg * Math.PI) / 180;
      while (endRad < startRad) endRad += 2 * Math.PI;
      const totalArc = endRad - startRad;
      const effectiveOffsetY = (customOrbitOffsetY || 40) * (responsiveScale || 1);

      // Rozmieszczenie 7 działów wzdłuż otwartej podkowy z dopasowanym odstępem na dole
      nodeElements.forEach((el, i) => {
        const t = getNodeParamT(i, count);
        const angle = startRad + t * totalArc;

        const x = Math.cos(angle) * radiusX;
        const y = Math.sin(angle) * radiusY + effectiveOffsetY;

        // Na dole (dno podkowy, sin(angle) blisko 1) kafelki są najbardziej z przodu (Z max)
        // Po bokach u góry (przy logotypie, sin(angle) ujemny) kafelki są lekko głębiej
        const normZ = (Math.sin(angle) + 1) / 2; // 0 na samej górze, 1 na samym dole
        const z = (20 + normZ * radiusZ);

        // Kąt lekkiego nachylenia do środka ekranu (rotacja Y)
        const rotY = Math.cos(angle) * -16;

        const baseScale = (0.92 + normZ * 0.18) * (responsiveScale || 1);
        const opacity = 0.88 + normZ * 0.12;
        const zIndex = Math.round(normZ * 200) + 20;

        const isHovered = el.matches(':hover, :focus-visible') || el.classList.contains('is-active');

        el.style.display = 'block';
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${baseScale.toFixed(3)})`;
        el.style.opacity = isHovered ? '1' : opacity.toFixed(2);
        el.style.zIndex = isHovered ? '9999' : zIndex;
        el.style.filter = 'none';
      });

      requestAnimationFrame(renderLoop);
    }

    // ════════════════════════════════════════════════════════════
    // OBSŁUGA SUBTELNEGO EFEKTU PARALAKSY MYSZY (BEZ OBROTU W KOŁO)
    // ════════════════════════════════════════════════════════════
    window.addEventListener('mousemove', (e) => {
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      
      mouseTiltY = relX * 5.5;  // Delikatne odchylenie poziome do 5.5 stopnia
      mouseTiltX = -relY * 3.5; // Delikatne odchylenie pionowe do 3.5 stopnia
    });

    // Przycisk Reset Widoku kamery
    const btnReset = document.getElementById('btn-rot-reset');
    if (btnReset) {
      btnReset?.addEventListener('click', () => {
        mouseTiltX = 0;
        mouseTiltY = 0;
      });
    }

    // Inicjalizacja resize
    window.addEventListener('resize', () => {
      updateDimensions();
      sizeIceBackground();
    });

    // Wysokość tła 3D: od góry do końca bloku treści z marginesem na wygaszenie
    function sizeIceBackground() {
      const bg = document.getElementById('ice-3d-bg');
      const card = document.getElementById('dept-modal-card');
      const split = document.getElementById('modal-hero-split-wrap');
      if (!bg || !card || !split || bg.classList.contains('hidden')) return;
      const h = split.getBoundingClientRect().bottom - card.getBoundingClientRect().top + 140;
      bg.style.height = Math.max(h, window.innerHeight * 0.9) + 'px';
    }

    // ════════════════════════════════════════════════════════════
    // OBSŁUGA MODALA SZCZEGÓŁÓW DZIAŁU
    // ════════════════════════════════════════════════════════════
    const modalBackdrop = document.getElementById('dept-modal-backdrop');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalIconWrap = document.getElementById('modal-icon-wrap');
    const modalHeaderIcon = document.getElementById('modal-header-icon');
    const modalBadge = document.getElementById('modal-badge');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalLead = document.getElementById('modal-lead');
    const modalServicesList = document.getElementById('modal-services-list');
    const modalGallery = document.getElementById('modal-gallery');
    const modalPrevDeptBtn = document.getElementById('dept-modal-arrow-prev');
    const modalNextDeptBtn = document.getElementById('dept-modal-arrow-next');

    let currentOpenDeptIdx = 0;

    // Zdanie z WIELKICH LITER -> zdanie zwykłe (pierwsza litera duża, skróty zostają); tekst z małymi literami bez zmian
    const SC_KEEP = new Set(['MDS','LED','VIP','HACCP','3D','PDF','POS','RGB','ABC','ART','BAR']);
    function sc(text) {
      if (!text) return text;
      // tekst pisany wersalikami = co najmniej 80% wielkich liter (pozwala na wtrącenia typu „np.”)
      const plain = text.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '');
      const up = (plain.match(/[A-ZĄĆĘŁŃÓŚŹŻ]/g) || []).length, lo = (plain.match(/[a-ząćęłńóśźż]/g) || []).length;
      if (up === 0 || up / (up + lo) < 0.8) return text;
      let first = true;
      return text.split(/(<[^>]+>|&[a-z]+;)/).map(seg => {
        if (/^(<|&)/.test(seg)) return seg;
        return seg.replace(/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż0-9]+/g, (w) => {
          if (SC_KEEP.has(w)) { first = false; return w; }
          const low = w.toLowerCase();
          if (first && /[a-ząćęłńóśźż]/i.test(w)) { first = false; return low.charAt(0).toUpperCase() + low.slice(1); }
          if (/[a-ząćęłńóśźż]/i.test(w)) first = false;
          return low;
        });
      }).join('').replace(/hoshizaki/gi, 'Hoshizaki').replace(/\bwarszaw(a|ie|y|ą)\b/gi, (m, e) => 'Warszaw' + e.toLowerCase()).replace(/\bpolsce\b/gi, 'Polsce');
    }

    // Wiąże twardą spacją jednoliterowe spójniki i przyimki w języku polskim (ochrona przed sierotami)
    function fixPolishOrphans(text) {
      if (!text) return '';
      return text.replace(/(^|[\s>(])([a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ])\s+/g, '$1$2&nbsp;');
    }

    // ══════════════════════════════════════════════════════════════
    // RENDEROWANIE GÓRNEGO PASKA NAWIGACJI PIKTOGRAMOWEJ (WERSJA A)
    // ══════════════════════════════════════════════════════════════
    function renderDeptTopbarNav(activeIdx) {
      const bar = document.getElementById('dept-modal-piktogramy-bar');
      if (!bar) return;

      bar.innerHTML = `
        <div class="w-full grid grid-cols-7 gap-0.5 sm:gap-1.5 md:gap-2 items-stretch select-none">
          ${DEPARTMENTS.map((dept, idx) => {
            const isActive = idx === activeIdx;
            const formattedTitle = dept.title === 'FABRYKA LODU' ? 'FABRYKA<br>LODU' : dept.title;

            return `
              <button type="button" onclick="openDeptModal(${idx})"
                      title="${dept.title}"
                      class="dept-topbar-item group relative flex flex-col items-center justify-center rounded-lg sm:rounded-xl md:rounded-2xl cursor-pointer select-none overflow-hidden text-center transition-all duration-300 ${isActive ? 'tab-active bg-gradient-to-b from-[#2c2213] via-[#1e170d] to-[#120f09] border-2 border-[#FACB7D] scale-[1.01]' : 'tab-inactive bg-black/40 hover:bg-[#FACB7D]/12 border border-white/10 hover:border-[#FACB7D]/45 hover:scale-[1.01]'}">
                
                <!-- Piktogram SVG (Płynnie skalowany z ekranem) -->
                <div class="dept-topbar-icon shrink-0 flex items-center justify-center transition-transform duration-300">
                  <div class="svg-icon w-full h-full">
                    ${dept.iconSvg}
                  </div>
                </div>

                <!-- Tytuł działu (Płynna typografia fluid clamp, zawsze w 100% czytelna i bez ucięć) -->
                <div class="w-full flex flex-col justify-center text-center overflow-hidden">
                  <span class="dept-topbar-title ${isActive ? 'text-[#FACB7D]' : 'text-white/85 group-hover:text-white'}">
                    ${formattedTitle}
                  </span>
                </div>

                <!-- Aktywny złoty pasek akcentujący u dołu -->
                ${isActive ? '<div class="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-[#FACB7D] rounded-full"></div>' : ''}

              </button>
            `;
          }).join('')}

          <!-- 7. PRZYCISK POWRÓT DO STRONY GŁÓWNEJ (W TAKIM SAMYM KSZTAŁCIE JAK POZOSTAŁE PRZYCISKI) -->
          <button id="dept-modal-topbar-close-btn" type="button" onclick="closeDeptModal()"
                  title="Powrót do strony głównej (Esc)" aria-label="Powrót do strony głównej"
                  class="dept-topbar-item group relative flex flex-col items-center justify-center rounded-lg sm:rounded-xl md:rounded-2xl cursor-pointer select-none overflow-hidden text-center transition-all duration-300 tab-inactive bg-black/40 hover:bg-[#FACB7D]/15 border border-[#FACB7D]/30 hover:border-[#FACB7D]">
            
            <!-- Piktogram X (zamknięcie / powrót) -->
            <div class="dept-topbar-icon shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:rotate-90">
              <div class="w-full h-full flex items-center justify-center p-1 sm:p-2 md:p-3">
                <svg class="w-full h-full text-[#FACB7D] filter" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
            </div>

            <!-- Tytuł przycisku powrotu -->
            <div class="w-full flex flex-col justify-center text-center overflow-hidden">
              <span class="dept-topbar-title text-[#FACB7D] group-hover:text-white">
                POWRÓT
              </span>
            </div>
          </button>

        </div>
      `;
    }

    // Ramka liniowa jak na stronie głównej: prosta linia rozciągana na szerokość
    // + grupa 4 słupków o stałej szerokości (nie deformuje się na wąskich kartach).
    // pos: 'top' (słupki po prawej, w górę) | 'bottom' (słupki po lewej, w dół); s: skala.
    function artbarLineFrame(pos, s = 1) {
      const H = 34 * s, step = 18 * s, groupW = 78 * s;
      const heights = [6, 13, 21, 28].map(h => h * s);
      const ln = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FACB7D" stroke-width="1.3" stroke-linecap="square" vector-effect="non-scaling-stroke"/>`;
      const stretch = (y) => `<svg class="flex-1 min-w-0 overflow-visible" height="${H}" viewBox="0 0 100 ${H}" fill="none" preserveAspectRatio="none">${ln(0, y, 100, y)}</svg>`;
      let bars = '';
      if (pos === 'top') {
        const base = H - 3 * s;
        heights.forEach((h, k) => { const x = step * (k + 1); bars += ln(x, base - h, x, base); });
        return `<div class="dept-frame-line flex w-full pointer-events-none overflow-visible">${stretch(base)}<svg class="shrink-0 overflow-visible" width="${groupW}" height="${H}" viewBox="0 0 ${groupW} ${H}" fill="none">${bars}</svg></div>`;
      }
      const base = 3 * s;
      heights.forEach((h, k) => { const x = step * (k + 1); bars += ln(x, base, x, base + h); });
      return `<div class="dept-frame-line flex w-full pointer-events-none overflow-visible">${stretch(base)}<svg class="shrink-0 overflow-visible" width="${groupW}" height="${H}" viewBox="0 0 ${groupW} ${H}" fill="none">${bars}</svg></div>`;
    }

    // ── Ikony liniowe okna działu (jeden styl: kreska 1.5, gradient złoto→pomarańcz) ──
    const DEPT_ICONS = {
      cube:'<path class="f" d="M5.07 15L12 19L12 11L5.07 7z"/><path class="f" d="M18.93 15L12 19L12 11L18.93 7z"/><path class="f" d="M12 3L18.93 7L12 11L5.07 7z"/>',
      box:'<path class="f" d="M4.21 14L12.87 19L12.87 12.5L4.21 7.5z"/><path class="f" d="M19.79 15L12.87 19L12.87 12.5L19.79 8.5z"/><path class="f" d="M11.13 3.5L19.79 8.5L12.87 12.5L4.21 7.5z"/><path d="M7.67 5.5L16.33 10.5"/><path d="M18.06 7.5L11.13 11.5"/><path d="M11.13 11.5L11.13 14.5"/>',
      ice:'<path class="f" d="M13.46 6.86L17.18 9.01L17.18 13.31L13.46 15.46L9.73 13.31L9.73 9.01z"/><path d="M9.73 9.01L13.46 11.16L17.18 9.01M13.46 11.16L13.46 15.46"/><path d="M10.54 11.16L10.54 12.79L11.31 13.24"/><path class="f" d="M10.54 2.65L14.27 4.8L14.27 9.11L10.54 11.26L6.82 9.11L6.82 4.8z"/><path d="M6.82 4.8L10.54 6.96L14.27 4.8M10.54 6.96L10.54 11.26"/><path d="M7.63 6.96L7.63 8.59L8.4 9.03"/><path class="f" d="M10.54 11.9L14.27 14.05L14.27 18.36L10.54 20.51L6.82 18.36L6.82 14.05z"/><path d="M6.82 14.05L10.54 16.2L14.27 14.05M10.54 16.2L10.54 20.51"/><path d="M7.63 16.2L7.63 17.84L8.4 18.28"/><path class="f" d="M4.72 8.54L8.44 10.69L8.44 14.99L4.72 17.14L0.99 14.99L0.99 10.69z"/><path d="M0.99 10.69L4.72 12.84L8.44 10.69M4.72 12.84L4.72 17.14"/><path d="M1.81 12.84L1.81 14.47L2.57 14.92"/><path class="f" d="M19.28 12.74L23.01 14.89L23.01 19.2L19.28 21.35L15.56 19.2L15.56 14.89z"/><path d="M15.56 14.89L19.28 17.04L23.01 14.89M19.28 17.04L19.28 21.35"/><path d="M16.37 17.04L16.37 18.68L17.14 19.12"/>',
      warehouse:'<path class="f" d="M3.34 13L13.73 19L13.73 14L3.34 8z"/><path class="f" d="M20.66 15L13.73 19L13.73 14L20.66 10z"/><path class="f" d="M10.27 4L20.66 10L13.73 14L3.34 8z"/><path class="f" d="M20.66 10L13.73 14L17.2 8.5z"/><path class="f" d="M3.34 8L13.73 14L17.2 8.5L6.8 2.5z"/><path class="f" d="M10.27 4L20.66 10L17.2 8.5L6.8 2.5z"/><path class="f" d="M6.37 14.75L9.83 16.75L9.83 13.35L6.37 11.35z"/><path d="M6.37 13.05L9.83 15.05"/>',
      truck:'<path class="f" d="M3.34 10L12 15L12 8.5L3.34 3.5z"/><path class="f" d="M17.2 12L12 15L12 8.5L17.2 5.5z"/><path class="f" d="M8.54 0.5L17.2 5.5L12 8.5L3.34 3.5z"/><path class="f" d="M12.52 15.3L15.98 17.3L15.98 12.9L12.52 10.9z"/><path class="f" d="M21.18 14.3L15.98 17.3L15.98 12.9L21.18 9.9z"/><path class="f" d="M17.72 7.9L21.18 9.9L15.98 12.9L12.52 10.9z"/><path class="f" d="M13.39 13.4L15.98 14.9L15.98 13.3L13.39 11.8z"/><g transform="matrix(0.11 0.06 0 0.13 4.38 9.6)"><circle class="f" cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3.5"/></g><g transform="matrix(0.11 0.06 0 0.13 8.88 12.2)"><circle class="f" cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3.5"/></g><g transform="matrix(0.11 0.06 0 0.13 13.21 14.7)"><circle class="f" cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3.5"/></g>',
      factory:'<path class="f" d="M19.62 14.6L21.53 15.7L21.53 2.7L19.62 1.6z"/><path class="f" d="M23.43 14.6L21.53 15.7L21.53 2.7L23.43 1.6z"/><path class="f" d="M21.53 0.5L23.43 1.6L21.53 2.7L19.62 1.6z"/><path class="f" d="M2.47 12.5L13.73 19L13.73 14.5L2.47 8z"/><path class="f" d="M19.79 15.5L13.73 19L13.73 14.5L19.79 11z"/><path class="f" d="M8.54 4.5L19.79 11L13.73 14.5L2.47 8z"/><path class="f" d="M2.47 8L6.2 10.15L2.47 4.5z"/><path class="f" d="M6.2 10.15L9.92 12.3L6.2 6.65z"/><path class="f" d="M9.92 12.3L13.65 14.45L9.92 8.8z"/><path class="f" d="M4.21 12.3L5.59 13.1L5.59 11.5L4.21 10.7z"/><path class="f" d="M7.93 14.45L9.32 15.25L9.32 13.65L7.93 12.85z"/><path class="f" d="M11.65 16.6L13.04 17.4L13.04 15.8L11.65 15z"/>',
      tent:'<path class="f" d="M1.61 15.5L12 21.5L12 4.5z"/><path class="f" d="M22.39 15.5L12 21.5L12 4.5z"/><path d="M12 4.5L12 2.7"/><path class="f" d="M5.76 17.9L7.84 19.1L6.8 14.5z"/>',
      coins:'<path class="f" d="M4.65 12.8L4.65 15A7.35 4.24 0 0 0 19.35 15L19.35 12.8z"/><ellipse class="f" cx="12" cy="12.8" rx="7.35" ry="4.24"/><path class="f" d="M4.65 10.2L4.65 12.4A7.35 4.24 0 0 0 19.35 12.4L19.35 10.2z"/><ellipse class="f" cx="12" cy="10.2" rx="7.35" ry="4.24"/><path class="f" d="M4.65 7.6L4.65 9.8A7.35 4.24 0 0 0 19.35 9.8L19.35 7.6z"/><ellipse class="f" cx="12" cy="7.6" rx="7.35" ry="4.24"/>',
      glass:'<ellipse class="f" cx="12" cy="17.3" rx="3.96" ry="2.28"/><path d="M12 17.3L12 11.13"/><path class="f" d="M5.14 4.48L12 11.13L18.86 4.48"/><ellipse class="f" cx="12" cy="4.48" rx="6.52" ry="3.76"/><path d="M13.65 4.48L18.58 -0.27"/>',
      layers:'<path class="f" d="M2.65 14.5L12 19.9L12 18.46L2.65 13.06z"/><path class="f" d="M21.35 14.5L12 19.9L12 18.46L21.35 13.06z"/><path class="f" d="M12 7.66L21.35 13.06L12 18.46L2.65 13.06z"/><path class="f" d="M2.65 11.26L12 16.66L12 15.22L2.65 9.82z"/><path class="f" d="M21.35 11.26L12 16.66L12 15.22L21.35 9.82z"/><path class="f" d="M12 4.42L21.35 9.82L12 15.22L2.65 9.82z"/><path class="f" d="M2.65 8.02L12 13.42L12 11.98L2.65 6.58z"/><path class="f" d="M21.35 8.02L12 13.42L12 11.98L21.35 6.58z"/><path class="f" d="M12 1.18L21.35 6.58L12 11.98L2.65 6.58z"/>',
      gate:'<path class="f" d="M3.86 13.2L5.94 14.4L5.94 4.4L3.86 3.2z"/><path class="f" d="M8.02 13.2L5.94 14.4L5.94 4.4L8.02 3.2z"/><path class="f" d="M5.94 2L8.02 3.2L5.94 4.4L3.86 3.2z"/><path class="f" d="M13.91 19L15.98 20.2L15.98 10.2L13.91 9z"/><path class="f" d="M18.06 19L15.98 20.2L15.98 10.2L18.06 9z"/><path class="f" d="M15.98 7.8L18.06 9L15.98 10.2L13.91 9z"/><path class="f" d="M2.82 3L16.33 10.8L16.33 8.6L2.82 0.8z"/><path class="f" d="M19.1 9.2L16.33 10.8L16.33 8.6L19.1 7z"/><path class="f" d="M5.59 -0.8L19.1 7L16.33 8.6L2.82 0.8z"/>',
      sofa:'<path class="f" d="M7.67 10L19.79 17L19.79 9L7.67 2z"/><path class="f" d="M22.39 15.5L19.79 17L19.79 9L22.39 7.5z"/><path class="f" d="M10.27 0.5L22.39 7.5L19.79 9L7.67 2z"/><path class="f" d="M1.61 13.5L4.21 15L4.21 9.5L1.61 8z"/><path class="f" d="M10.27 11.5L4.21 15L4.21 9.5L10.27 6z"/><path class="f" d="M7.67 4.5L10.27 6L4.21 9.5L1.61 8z"/><path class="f" d="M4.21 15L11.13 19L11.13 15.4L4.21 11.4z"/><path class="f" d="M17.2 15.5L11.13 19L11.13 15.4L17.2 11.9z"/><path class="f" d="M10.27 7.9L17.2 11.9L11.13 15.4L4.21 11.4z"/><path class="f" d="M11.13 19L13.73 20.5L13.73 15L11.13 13.5z"/><path class="f" d="M19.79 17L13.73 20.5L13.73 15L19.79 11.5z"/><path class="f" d="M17.2 10L19.79 11.5L13.73 15L11.13 13.5z"/>',
      stage:'<path class="f" d="M10.68 8.61L12 9.37L12 -2.03L10.68 -2.79z"/><path class="f" d="M13.32 8.61L12 9.37L12 -2.03L13.32 -2.79z"/><path class="f" d="M12 -3.55L13.32 -2.79L12 -2.03L10.68 -2.79z"/><path class="f" d="M20.89 14.5L22.2 15.26L22.2 3.86L20.89 3.1z"/><path class="f" d="M23.52 14.5L22.2 15.26L22.2 3.86L23.52 3.1z"/><path class="f" d="M22.2 2.34L23.52 3.1L22.2 3.86L20.89 3.1z"/><path class="f" d="M1.3 14.03L12.82 20.68L12.82 18.4L1.3 11.75z"/><path class="f" d="M21.05 15.93L12.82 20.68L12.82 18.4L21.05 13.65z"/><path class="f" d="M9.53 7L21.05 13.65L12.82 18.4L1.3 11.75z"/><path class="f" d="M9.86 -2.88L22.37 4.34L22.37 2.63L9.86 -4.59z"/><path class="f" d="M24.34 3.2L22.37 4.34L22.37 2.63L24.34 1.48z"/><path class="f" d="M11.84 -5.73L24.34 1.48L22.37 2.63L9.86 -4.59z"/><path d="M13.81 -1.74L14.63 1.58"/><path d="M17.1 0.16L17.1 3.01"/><path d="M20.39 2.06L19.57 4.43"/>',
      spot:'<ellipse class="" cx="12" cy="16.09" rx="5.35" ry="3.09"/><path d="M12 10.2L12 -0.25"/><path class="f" d="M9.2 0.89L12 2.51L12 -0.72L9.2 -2.34z"/><path class="f" d="M14.8 0.89L12 2.51L12 -0.72L14.8 -2.34z"/><path class="f" d="M12 -3.95L14.8 -2.34L12 -0.72L9.2 -2.34z"/><path d="M12 2.32L12 19.15"/><path d="M9.2 0.7L4.6 15.81"/><path d="M14.8 0.7L19.4 15.81"/>',
      pin:'<path class="f" d="M0.31 13.8L12 20.55L12 19.65L0.31 12.9z"/><path class="f" d="M23.69 13.8L12 20.55L12 19.65L23.69 12.9z"/><path class="f" d="M12 6.15L23.69 12.9L12 19.65L0.31 12.9z"/><path d="M7.32 8.85L19.01 15.6"/><path d="M19.01 10.2L7.32 16.95"/><ellipse class="" cx="12" cy="12.9" rx="1.54" ry="0.89"/><g transform="matrix(0.52 0.3 0 0.6 5.76 -5.1)"><path class="f" d="M12 24s-8-7-8-12.5a8 8 0 0 1 16 0C20 17 12 24 12 24z"/><circle cx="12" cy="11.5" r="3"/></g>',
      shield:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></g>',
      check:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M3.5 12.5l6 6 11-13"/></g>',
      star:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></g>',
      clock:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g>',
      bolt:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></g>',
      bulb:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></g>',
      palette:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.5-1.2.3-2.3 1.6-2.3H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.5" r="1.1"/><circle cx="15" cy="8" r="1.1"/></g>',
      weather:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M7 15.5a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.6a3.5 3.5 0 0 1 .5 6.9z"/><path d="M8.5 18.5l-1 2.5M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5"/></g>',
      cart:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M2 4h3l2.5 11h11L21 7H6"/><circle cx="9" cy="19.5" r="1.6"/><circle cx="17" cy="19.5" r="1.6"/></g>',
      tools:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/></g>',
      people:'<path class="f" d="M6.24 10.93L19.4 18.52L16.94 19.95L3.77 12.35z"/><path class="f" d="M5.83 11.63L18.17 18.75L18.17 4.51L5.83 -2.61z"/><g transform="matrix(0.48 0.28 0 0.55 6.24 -1.9)"><circle cx="12" cy="6" r="3.2"/><path d="M5.5 21v-3.5a6.5 6.5 0 0 1 13 0V21"/></g>',
      map:'<path class="f" d="M-0.99 12.8L12 20.3L12 19.4L-0.99 11.9z"/><path class="f" d="M24.99 12.8L12 20.3L12 19.4L24.99 11.9z"/><path class="f" d="M12 4.4L24.99 11.9L12 19.4L-0.99 11.9z"/><g transform="matrix(0.51 0.29 -0.51 0.29 12 4.9)"><path d="M2 4l7-2 6 2 7-2v18l-7 2-6-2-7 2z"/><path d="M9 2v18M15 4v18"/></g>',
      route:'<path class="f" d="M-0.99 12.8L12 20.3L12 19.4L-0.99 11.9z"/><path class="f" d="M24.99 12.8L12 20.3L12 19.4L24.99 11.9z"/><path class="f" d="M12 4.4L24.99 11.9L12 19.4L-0.99 11.9z"/><g transform="matrix(0.51 0.29 -0.51 0.29 12 4.9)"><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="5" r="2.2"/><path d="M7.2 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8.8"/></g>',
      layout:'<path class="f" d="M-0.99 12.8L12 20.3L12 19.4L-0.99 11.9z"/><path class="f" d="M24.99 12.8L12 20.3L12 19.4L24.99 11.9z"/><path class="f" d="M12 4.4L24.99 11.9L12 19.4L-0.99 11.9z"/><g transform="matrix(0.51 0.29 -0.51 0.29 12 4.9)"><path d="M2 2h20v20H2z"/><path d="M2 10h9V2M11 22v-7h11M15 10h7"/></g>',
      ruler:'<path class="f" d="M-0.99 12.8L12 20.3L12 19.4L-0.99 11.9z"/><path class="f" d="M24.99 12.8L12 20.3L12 19.4L24.99 11.9z"/><path class="f" d="M12 4.4L24.99 11.9L12 19.4L-0.99 11.9z"/><g transform="matrix(0.51 0.29 -0.51 0.29 12 4.9)"><path d="M3 21L21 3"/><path d="M3 21h6M3 21v-6"/><path d="M7 13l2 2M11 9l2 2M15 5l2 2"/></g>',
      doc:'<path class="f" d="M7.32 11.7L15.98 16.7L15.98 3.7L7.32 -1.3z"/><path class="f" d="M17.2 16L15.98 16.7L15.98 3.7L17.2 3z"/><path class="f" d="M8.54 -2L17.2 3L15.98 3.7L7.32 -1.3z"/><g transform="matrix(0.36 0.21 0 0.42 7.32 1.7)"><path d="M4 7h11M4 11h14M4 15h14M4 19h9"/></g>',
      calendar:'<path class="f" d="M6.46 11.2L16.85 17.2L16.85 6.2L6.46 0.2z"/><path class="f" d="M18.06 16.5L16.85 17.2L16.85 6.2L18.06 5.5z"/><path class="f" d="M7.67 -0.5L18.06 5.5L16.85 6.2L6.46 0.2z"/><path d="M6.46 3.2L16.85 9.2"/><path d="M9.66 1.35L9.66 -0.25"/><path d="M14.86 4.35L14.86 2.75"/><g transform="matrix(0.36 0.21 0 0.42 7.15 0.8)"><path d="M3 4h3M10 4h3M17 4h3M3 9h3M10 9h3M17 9h3M3 14h3M10 14h3"/></g>',
      pen:'<path class="f" d="M5.07 15L6.8 16L6.8 14L5.07 13z"/><path class="f" d="M18.93 9L6.8 16L6.8 14L18.93 7z"/><path class="f" d="M17.2 6L18.93 7L6.8 14L5.07 13z"/><path d="M5.07 15L3.77 15.75"/>'
    };
    // Piktogramy wszystkich działów (już w docelowym nachyleniu, bez odbicia, ze ścianami: .f tło, .ft góra, .fl lewa). Klucz: dział-B/S/W + numer (B = korzyści, S = usługi, W = jak działamy)
    Object.assign(DEPT_ICONS, {
      "fl-B1":"<path d=\"M1 12.6A5.6 5.6 0 0 0 6.6 17.6C9.4 17.6 10.6 14.6 12 12C13.4 9.4 14.6 6.4 17.4 6.4A5.6 5.6 0 0 1 23 11.4\"/><path d=\"M23 12.6A5.6 5.6 0 0 1 17.4 17.6C14.6 17.6 13.4 14.6 12 12C10.6 9.4 9.4 6.4 6.6 6.4A5.6 5.6 0 0 0 1 11.4\"/><path d=\"M24.41 9.71L23 11.4L21.59 9.71\"/><path d=\"M2.41 9.71L1 11.4L-0.41 9.71\"/><path class=\"f\" d=\"M4.83 9.96L5.31 14.04A1.29 0.51 0 0 0 7.89 14.04L8.37 9.96z\"/><path d=\"M6.87 9.96L7.69 8.19\"/><ellipse class=\"f\" cx=\"6.6\" cy=\"9.96\" rx=\"1.77\" ry=\"0.68\"/><path d=\"M5.44 12.14H7.76\"/><path class=\"f\" d=\"M15.6 13.6V14.5A1.8 0.8 0 0 0 19.2 14.5V13.6z\"/><ellipse class=\"f\" cx=\"17.4\" cy=\"13.6\" rx=\"1.8\" ry=\"0.8\"/><path class=\"f\" d=\"M15.6 12.65V13.55A1.8 0.8 0 0 0 19.2 13.55V12.65z\"/><ellipse class=\"f\" cx=\"17.4\" cy=\"12.65\" rx=\"1.8\" ry=\"0.8\"/><path class=\"f\" d=\"M15.6 11.7V12.6A1.8 0.8 0 0 0 19.2 12.6V11.7z\"/><ellipse class=\"f\" cx=\"17.4\" cy=\"11.7\" rx=\"1.8\" ry=\"0.8\"/>",
      "fl-B2":"<path class=\"f\" d=\"M12 6.2L17.89 9.6L17.89 16.4L12 19.8L6.11 16.4L6.11 9.6z\"/><path class=\"ft\" d=\"M12 6.2L17.89 9.6L12 13L6.11 9.6z\"/><path class=\"fl\" d=\"M6.11 9.6L12 13L12 19.8L6.11 16.4z\"/><path d=\"M6.11 9.6L12 13L17.89 9.6M12 13L12 19.8\"/><path d=\"M4.2 2.4Q4.2 5 6.8 5Q4.2 5 4.2 7.6Q4.2 5 1.6 5Q4.2 5 4.2 2.4z\"/><path d=\"M20 4.2Q20 6.2 22 6.2Q20 6.2 20 8.2Q20 6.2 18 6.2Q20 6.2 20 4.2z\"/><path d=\"M19.2 18.1Q19.2 19.5 20.6 19.5Q19.2 19.5 19.2 20.9Q19.2 19.5 17.8 19.5Q19.2 19.5 19.2 18.1z\"/><path d=\"M7.2 11L9.2 12.2M7.2 14.2V16.8\"/>",
      "fl-B3":"<path class=\"fl\" d=\"M17.21 12.86L14.91 11.53L14.91 7.95L17.21 9.27z\"/><path class=\"f\" d=\"M17.21 12.86L21.13 10.6L21.13 7.01L17.21 9.27z\"/><path class=\"ft\" d=\"M17.21 9.27L21.13 7.01L18.83 5.68L14.91 7.95z\"/><g transform=\"matrix(0.1 -0.06 0 0.12 17.96 9.24)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"fl\" d=\"M9.1 16.53L5.59 14.5L5.59 9.04L9.1 11.07z\"/><path class=\"f\" d=\"M9.1 16.53L14.78 13.25L14.78 7.79L9.1 11.07z\"/><path class=\"ft\" d=\"M9.1 11.07L14.78 7.79L11.26 5.76L5.59 9.04z\"/><path class=\"fl\" d=\"M6.13 17.93L3.16 16.21L3.16 12.63L6.13 14.34z\"/><path class=\"f\" d=\"M6.13 17.93L8.56 16.53L8.56 12.94L6.13 14.34z\"/><path class=\"ft\" d=\"M6.13 14.34L8.56 12.94L5.59 11.22L3.16 12.63z\"/><g transform=\"matrix(0.12 0.07 0 0.1 3.16 12.63)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 6.47 14.69)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.49 17.53)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 10.12 16.01)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 13.75 13.92)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M8.43 12.86L5.86 11.38L5.86 9.66L8.43 11.14z\"/><path class=\"f\" d=\"M8.43 12.86L9.44 12.28L9.44 10.56L8.43 11.14z\"/><path class=\"ft\" d=\"M8.43 11.14L9.44 10.56L6.87 9.08L5.86 9.66z\"/><g transform=\"matrix(0.16 -0.09 0 0.18 10.05 11.07)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g>",
      "fl-B4":"<path class=\"fl\" d=\"M6.57 18.8L6.31 18.65L6.31 7.65L6.57 7.8z\"/><path class=\"f\" d=\"M6.57 18.8L13.67 14.7L13.67 3.7L6.57 7.8z\"/><path class=\"ft\" d=\"M6.57 7.8L13.67 3.7L13.41 3.55L6.31 7.65z\"/><g transform=\"matrix(0.24 -0.14 0 0.39 7.28 8.27)\"><path d=\"M3 4H21M3 9H21\"/></g><path class=\"fl\" d=\"M6.4 20.6L6.11 20.43L6.11 9.23L6.4 9.4z\"/><path class=\"f\" d=\"M6.4 20.6L13.67 16.4L13.67 5.2L6.4 9.4z\"/><path class=\"ft\" d=\"M6.4 9.4L13.67 5.2L13.38 5.03L6.11 9.23z\"/><g transform=\"matrix(0.24 -0.14 0 0.39 7.13 9.88)\"><path d=\"M3 4H21M3 8H21\"/><circle cx=\"12\" cy=\"16\" r=\"4\"/><path d=\"M9.6 19L8.4 23L12 21.2L15.6 23L14.4 19\"/></g>",
      "fl-B5":"<path class=\"fl\" d=\"M17.17 13.6L13.36 11.4L13.36 7L17.17 9.2z\"/><path class=\"f\" d=\"M17.17 13.6L20.98 11.4L20.98 7L17.17 9.2z\"/><path class=\"ft\" d=\"M17.17 9.2L20.98 7L17.17 4.8L13.36 7z\"/><path class=\"fl\" d=\"M9.9 17.8L7.3 16.3L7.3 13.3L9.9 14.8z\"/><path class=\"f\" d=\"M9.9 17.8L12.49 16.3L12.49 13.3L9.9 14.8z\"/><path class=\"ft\" d=\"M9.9 14.8L12.49 13.3L9.9 11.8L7.3 13.3z\"/><path class=\"fl\" d=\"M4.7 20.8L2.97 19.8L2.97 17.8L4.7 18.8z\"/><path class=\"f\" d=\"M4.7 20.8L6.43 19.8L6.43 17.8L4.7 18.8z\"/><path class=\"ft\" d=\"M4.7 18.8L6.43 17.8L4.7 16.8L2.97 17.8z\"/>",
      "fl-B6":"<path class=\"f\" d=\"M13.6 6.3L15.85 7.6L15.85 10.2L13.6 11.5L11.35 10.2L11.35 7.6z\"/><path class=\"ft\" d=\"M13.6 6.3L15.85 7.6L13.6 8.9L11.35 7.6z\"/><path class=\"fl\" d=\"M11.35 7.6L13.6 8.9L13.6 11.5L11.35 10.2z\"/><path d=\"M11.35 7.6L13.6 8.9L15.85 7.6M13.6 8.9L13.6 11.5\"/><path d=\"M11.84 8.9L11.84 9.89L12.31 10.15\"/><circle class=\"f\" cx=\"7.25\" cy=\"3.9\" r=\"1.7\"/><path class=\"f\" d=\"M4.05 10.6C4.05 7.9 5.45 5.8 7.25 5.8L10.45 10.6L10.45 10.1C10.45 7.9 9.05 5.8 7.25 5.8z\"/><path class=\"fl\" d=\"M5 20.4L0.67 17.9L0.67 12.3L5 14.8z\"/><path class=\"f\" d=\"M5 20.4L15.39 14.4L15.39 8.8L5 14.8z\"/><path class=\"ft\" d=\"M5 14.8L15.39 8.8L11.06 6.3L0.67 12.3z\"/>",
      "fl-S1":"<path class=\"fl\" d=\"M8.4 20.5L3.03 17.4L3.03 11.2L8.4 14.3z\"/><path class=\"f\" d=\"M8.4 20.5L16.37 15.9L16.37 9.7L8.4 14.3z\"/><path class=\"ft\" d=\"M8.4 14.3L16.37 9.7L11 6.6L3.03 11.2z\"/><g transform=\"matrix(0.25 -0.14 0 0.18 9.44 14.7)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M5 12H19\"/></g><path class=\"fl\" d=\"M8.4 13.9L3.72 11.2L3.72 5.8L8.4 8.5z\"/><path class=\"f\" d=\"M8.4 13.9L15.67 9.7L15.67 4.3L8.4 8.5z\"/><path class=\"ft\" d=\"M8.4 8.5L15.67 4.3L11 1.6L3.72 5.8z\"/><g transform=\"matrix(0.14 -0.08 0 0.13 9.09 9.5)\"><path d=\"M2 2H22V22H2z\"/></g><g transform=\"matrix(0.09 -0.05 0 0.11 12.9 7.6)\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 12L16 8\"/></g>",
      "fl-S2":"<path class=\"f\" d=\"M12 3.8L19.1 7.9L19.1 16.1L12 20.2L4.9 16.1L4.9 7.9z\"/><path class=\"ft\" d=\"M12 3.8L19.1 7.9L12 12L4.9 7.9z\"/><path class=\"fl\" d=\"M4.9 7.9L12 12L12 20.2L4.9 16.1z\"/><path d=\"M4.9 7.9L12 12L19.1 7.9M12 12L12 20.2\"/><path d=\"M6.46 12L6.46 15.12L7.92 15.94\"/>",
      "fl-S3":"<path class=\"f\" d=\"M5.6 20.6L3.5 18.6L4.6 16.3L7 16.7L7.9 19.1z\"/><path d=\"M4.6 16.3L5.6 18.4L7.9 19.1\"/><path d=\"M3.5 18.6L5.6 18.4L5.6 20.6\"/><path class=\"f\" d=\"M10.2 20.6L8.1 18.6L9.2 16.3L11.6 16.7L12.5 19.1z\"/><path d=\"M9.2 16.3L10.2 18.4L12.5 19.1\"/><path d=\"M8.1 18.6L10.2 18.4L10.2 20.6\"/><path class=\"f\" d=\"M14.8 20.6L12.7 18.6L13.8 16.3L16.2 16.7L17.1 19.1z\"/><path d=\"M13.8 16.3L14.8 18.4L17.1 19.1\"/><path d=\"M12.7 18.6L14.8 18.4L14.8 20.6\"/><path class=\"f\" d=\"M19.4 20.6L17.3 18.6L18.4 16.3L20.8 16.7L21.7 19.1z\"/><path d=\"M18.4 16.3L19.4 18.4L21.7 19.1\"/><path d=\"M17.3 18.6L19.4 18.4L19.4 20.6\"/><path class=\"f\" d=\"M8 16.6L5.9 14.6L7 12.3L9.4 12.7L10.3 15.1z\"/><path d=\"M7 12.3L8 14.4L10.3 15.1\"/><path d=\"M5.9 14.6L8 14.4L8 16.6\"/><path class=\"f\" d=\"M12.6 16.6L10.5 14.6L11.6 12.3L14 12.7L14.9 15.1z\"/><path d=\"M11.6 12.3L12.6 14.4L14.9 15.1\"/><path d=\"M10.5 14.6L12.6 14.4L12.6 16.6\"/><path class=\"f\" d=\"M17.2 16.6L15.1 14.6L16.2 12.3L18.6 12.7L19.5 15.1z\"/><path d=\"M16.2 12.3L17.2 14.4L19.5 15.1\"/><path d=\"M15.1 14.6L17.2 14.4L17.2 16.6\"/><path class=\"f\" d=\"M10.2 12.8L8.1 10.8L9.2 8.5L11.6 8.9L12.5 11.3z\"/><path d=\"M9.2 8.5L10.2 10.6L12.5 11.3\"/><path d=\"M8.1 10.8L10.2 10.6L10.2 12.8\"/><path class=\"f\" d=\"M14.8 12.8L12.7 10.8L13.8 8.5L16.2 8.9L17.1 11.3z\"/><path d=\"M13.8 8.5L14.8 10.6L17.1 11.3\"/><path d=\"M12.7 10.8L14.8 10.6L14.8 12.8\"/><path class=\"f\" d=\"M12.5 8.96L10.61 7.16L11.6 5.09L13.76 5.45L14.57 7.61z\"/><path d=\"M11.6 5.09L12.5 6.98L14.57 7.61\"/><path d=\"M10.61 7.16L12.5 6.98L12.5 8.96\"/><path d=\"M4 8.4C5 6.9 3 5.4 4 4.8S5 3 4 2.4\"/><path d=\"M20.2 9C21.3 7.25 19.1 5.5 20.2 4.8S21.3 2.7 20.2 2\"/><path d=\"M1.8 13.5C2.6 12.38 1 11.25 1.8 10.8S2.6 9.45 1.8 9\"/>",
      "fl-S4":"<path class=\"fl\" d=\"M9.6 20.2L5.62 17.9L5.62 8.9L9.6 11.2z\"/><path class=\"f\" d=\"M9.6 20.2L16.01 16.5L16.01 7.5L9.6 11.2z\"/><path class=\"f\" d=\"M9.6 11.2L16.01 7.5L12.02 5.2L5.62 8.9z\"/><path class=\"f\" d=\"M9.69 10.75L15.23 7.55L14.36 5.65L9.69 8.35z\"/><path d=\"M9.69 10.75L8.91 8.7L15.23 7.55\"/><g transform=\"matrix(0.19 -0.11 0 0.23 10.64 12.4)\"><path d=\"M4 5L7.5 3V19M13 11C13 4.5 21 4.5 21 11V13C21 19.5 13 19.5 13 13z\"/></g>",
      "fl-S5":"<path class=\"fl\" d=\"M9 16.33L5.49 14.3L5.49 8.84L9 10.87z\"/><path class=\"f\" d=\"M9 16.33L16.09 12.23L16.09 6.77L9 10.87z\"/><path class=\"ft\" d=\"M9 10.87L16.09 6.77L12.58 4.74L5.49 8.84z\"/><path class=\"fl\" d=\"M6.03 17.73L3.06 16.01L3.06 12.43L6.03 14.14z\"/><path class=\"f\" d=\"M6.03 17.73L8.46 16.33L8.46 12.74L6.03 14.14z\"/><path class=\"ft\" d=\"M6.03 14.14L8.46 12.74L5.49 11.02L3.06 12.43z\"/><g transform=\"matrix(0.12 0.07 0 0.1 3.06 12.43)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 6.37 14.49)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.39 17.33)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 10.28 15.67)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 14.82 13.05)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M8.33 12.66L5.76 11.18L5.76 9.46L8.33 10.94z\"/><path class=\"f\" d=\"M8.33 12.66L9.34 12.07L9.34 10.36L8.33 10.94z\"/><path class=\"ft\" d=\"M8.33 10.94L9.34 10.36L6.77 8.88L5.76 9.46z\"/><g transform=\"matrix(0.16 -0.09 0 0.18 10.66 10.46)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g>",
      "fl-S6":"<path class=\"fl\" d=\"M7 20L1.46 16.8L1.46 10.6L7 13.8z\"/><path class=\"f\" d=\"M7 20L16.18 14.7L16.18 8.5L7 13.8z\"/><path class=\"ft\" d=\"M7 13.8L16.18 8.5L10.64 5.3L1.46 10.6z\"/><g transform=\"matrix(0.17 -0.1 0 0.2 9.5 13.04)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g>",
      "fl-S7":"<path class=\"fl\" d=\"M6.2 19.3L1.35 16.5L1.35 15.5L6.2 18.3z\"/><path class=\"f\" d=\"M6.2 19.3L16.25 13.5L16.25 12.5L6.2 18.3z\"/><path class=\"ft\" d=\"M6.2 18.3L16.25 12.5L11.4 9.7L1.35 15.5z\"/><path d=\"M5.94 17.65L5.94 10.35L2.48 8.35L2.48 15.65\"/><g transform=\"matrix(0.87 -0.5 0 1 14.86 14.6)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1\"/><circle cx=\"0\" cy=\"0\" r=\"0.35\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.59 18.8)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1\"/><circle cx=\"0\" cy=\"0\" r=\"0.35\"/></g><path class=\"fl\" d=\"M12.52 14.35L8.37 11.95L8.37 8.15L12.52 10.55z\"/><path class=\"f\" d=\"M12.52 14.35L15.47 12.65L15.47 8.85L12.52 10.55z\"/><path class=\"ft\" d=\"M12.52 10.55L15.47 8.85L11.31 6.45L8.37 8.15z\"/><path class=\"fl\" d=\"M9.06 16.35L4.9 13.95L4.9 10.15L9.06 12.55z\"/><path class=\"f\" d=\"M9.06 16.35L12.35 14.45L12.35 10.65L9.06 12.55z\"/><path class=\"ft\" d=\"M9.06 12.55L12.35 10.65L8.19 8.25L4.9 10.15z\"/><path class=\"fl\" d=\"M10.1 11.55L6.63 9.55L6.63 6.55L10.1 8.55z\"/><path class=\"f\" d=\"M10.1 11.55L13.04 9.85L13.04 6.85L10.1 8.55z\"/><path class=\"ft\" d=\"M10.1 8.55L13.04 6.85L9.58 4.85L6.63 6.55z\"/>",
      "fl-S8":"<g transform=\"translate(-0.78 -0.45)\"><g transform=\"matrix(0.61 -0.35 0 0.83 6.8 2)\"><path class=\"f\" d=\"M12 2.5L20 5.6V12.4C20 17 16.6 20.2 12 21.5C7.4 20.2 4 17 4 12.4V5.6z\"/></g></g><g transform=\"matrix(0.61 -0.35 0 0.83 6.8 2)\"><path class=\"f\" d=\"M12 2.5L20 5.6V12.4C20 17 16.6 20.2 12 21.5C7.4 20.2 4 17 4 12.4V5.6z\"/><path d=\"M8.2 12.2L11 15L16 9.4\"/></g>",
      "fl-S9":"<path class=\"fl\" d=\"M7 20.4L1.46 17.2L1.46 8.8L7 12z\"/><path class=\"f\" d=\"M7 20.4L16.18 15.1L16.18 6.7L7 12z\"/><path class=\"ft\" d=\"M7 12L16.18 6.7L10.64 3.5L1.46 8.8z\"/><g transform=\"matrix(0.38 -0.22 0 0.35 7 12)\"><path d=\"M1 1H23V8H1z\"/><path d=\"M5 1V8M9.5 1V8M14.5 1V8M19 1V8\"/><path d=\"M3 11.5H11.5V22H3zM15 11.5H21V22H15z\"/></g>",
      "fl-W1":"<circle class=\"f\" cx=\"3.6\" cy=\"14.03\" r=\"1.09\"/><path class=\"f\" d=\"M1.8 18.4V16.21Q1.8 15.17 3.6 15.17Q5.41 15.17 5.41 16.21V18.4z\"/><path d=\"M2.89 18.4V20.49 M4.31 18.4V20.49\"/><circle class=\"f\" cx=\"8\" cy=\"14.14\" r=\"1.26\"/><path class=\"f\" d=\"M5.91 19.2V16.67Q5.91 15.46 8 15.46Q10.09 15.46 10.09 16.67V19.2z\"/><path d=\"M7.17 19.2V21.62 M8.82 19.2V21.62\"/><circle class=\"f\" cx=\"12.2\" cy=\"14.03\" r=\"1.09\"/><path class=\"f\" d=\"M10.39 18.4V16.21Q10.39 15.17 12.2 15.17Q14 15.17 14 16.21V18.4z\"/><path d=\"M11.49 18.4V20.49 M12.91 18.4V20.49\"/><path d=\"M14.4 12.4H17.6M16.4 10.8L18 12.4L16.4 14\"/><path class=\"f\" d=\"M21 10.8L23.08 12L23.08 14.4L21 15.6L18.92 14.4L18.92 12z\"/><path class=\"ft\" d=\"M21 10.8L23.08 12L21 13.2L18.92 12z\"/><path class=\"fl\" d=\"M18.92 12L21 13.2L21 15.6L18.92 14.4z\"/><path d=\"M18.92 12L21 13.2L23.08 12M21 13.2L21 15.6\"/><path class=\"f\" d=\"M18.2 16L20.28 17.2L20.28 19.6L18.2 20.8L16.12 19.6L16.12 17.2z\"/><path class=\"ft\" d=\"M18.2 16L20.28 17.2L18.2 18.4L16.12 17.2z\"/><path class=\"fl\" d=\"M16.12 17.2L18.2 18.4L18.2 20.8L16.12 19.6z\"/><path d=\"M16.12 17.2L18.2 18.4L20.28 17.2M18.2 18.4L18.2 20.8\"/><path class=\"f\" d=\"M22.4 16.9L24.05 17.85L24.05 19.75L22.4 20.7L20.75 19.75L20.75 17.85z\"/><path class=\"ft\" d=\"M22.4 16.9L24.05 17.85L22.4 18.8L20.75 17.85z\"/><path class=\"fl\" d=\"M20.75 17.85L22.4 18.8L22.4 20.7L20.75 19.75z\"/><path d=\"M20.75 17.85L22.4 18.8L24.05 17.85M22.4 18.8L22.4 20.7\"/>",
      "fl-W2":"<path class=\"fl\" d=\"M6.2 20.6L5.85 20.4L5.85 8.4L6.2 8.6z\"/><path class=\"f\" d=\"M6.2 20.6L15.21 15.4L15.21 3.4L6.2 8.6z\"/><path class=\"ft\" d=\"M6.2 8.6L15.21 3.4L14.86 3.2L5.85 8.4z\"/><g transform=\"matrix(0.3 -0.17 0 0.42 7.1 9.04)\"><path d=\"M2 8H22\"/><path d=\"M4 12H7M9 12H12M14 12H17M19 12H22M4 16H7M9 16H12M14 16H17\"/><circle cx=\"18\" cy=\"17\" r=\"2.2\"/></g><path d=\"M7.76 6.7V8.4\"/><path d=\"M9.84 5.5V7.2\"/><path d=\"M11.92 4.3V6\"/><path d=\"M13.99 3.1V4.8\"/>",
      "fl-W3":"<path class=\"fl\" d=\"M16.11 15.43L14.17 14.31L14.17 8.57L16.11 9.69z\"/><path class=\"f\" d=\"M16.11 15.43L20.11 13.12L20.11 7.38L16.11 9.69z\"/><path class=\"f\" d=\"M16.11 9.69L20.11 7.38L18.17 6.26L14.17 8.57z\"/><path class=\"f\" d=\"M16.23 9.41L19.62 7.45L19.08 6.36L16.29 7.97z\"/><path class=\"fl\" d=\"M7.5 20.4L3.86 18.3L3.86 14.38L7.5 16.48z\"/><path class=\"f\" d=\"M7.5 20.4L12.71 17.39L12.71 13.47L7.5 16.48z\"/><path class=\"ft\" d=\"M7.5 16.48L12.71 13.47L9.08 11.37L3.86 14.38z\"/><path class=\"fl\" d=\"M7.5 16.2L4.35 14.38L4.35 11.3L7.5 13.12z\"/><path class=\"f\" d=\"M7.5 16.2L12.23 13.47L12.23 10.39L7.5 13.12z\"/><path class=\"ft\" d=\"M7.5 13.12L12.23 10.39L9.08 8.57L4.35 11.3z\"/><g transform=\"matrix(0.09 -0.05 0 0.09 7.86 13.47)\"><path d=\"M2 2H22V22H2z\"/></g><path class=\"f\" d=\"M13.4 0.7L15.91 2.15L15.91 5.05L13.4 6.5L10.89 5.05L10.89 2.15z\"/><path class=\"ft\" d=\"M13.4 0.7L15.91 2.15L13.4 3.6L10.89 2.15z\"/><path class=\"fl\" d=\"M10.89 2.15L13.4 3.6L13.4 6.5L10.89 5.05z\"/><path d=\"M10.89 2.15L13.4 3.6L15.91 2.15M13.4 3.6L13.4 6.5\"/><path d=\"M11.44 3.6L11.44 4.7L11.96 4.99\"/>",
      "fl-W4":"<path class=\"f\" d=\"M15.2 8.89L18.72 6.86L18.05 3.26L14.53 5.29z\"/><path class=\"fl\" d=\"M17.26 13.3L15.2 12.11L15.2 8.89L17.26 10.08z\"/><path class=\"f\" d=\"M17.26 13.3L20.78 11.27L20.78 8.05L17.26 10.08z\"/><path class=\"ft\" d=\"M17.26 10.08L20.78 8.05L18.72 6.86L15.2 8.89z\"/><path class=\"f\" d=\"M17.26 9.66L20.05 8.05L18.72 7.28L15.93 8.89z\"/><path class=\"f\" d=\"M16.49 6.87L17.96 7.72L17.96 9.42L16.49 10.27L15.02 9.42L15.02 7.72z\"/><path class=\"ft\" d=\"M16.49 6.87L17.96 7.72L16.49 8.57L15.02 7.72z\"/><path class=\"fl\" d=\"M15.02 7.72L16.49 8.57L16.49 10.27L15.02 9.42z\"/><path d=\"M15.02 7.72L16.49 8.57L17.96 7.72M16.49 8.57L16.49 10.27\"/><path class=\"f\" d=\"M19.59 6.27L21.06 7.12L21.06 8.82L19.59 9.67L18.12 8.82L18.12 7.12z\"/><path class=\"ft\" d=\"M19.59 6.27L21.06 7.12L19.59 7.97L18.12 7.12z\"/><path class=\"fl\" d=\"M18.12 7.12L19.59 7.97L19.59 9.67L18.12 8.82z\"/><path d=\"M18.12 7.12L19.59 7.97L21.06 7.12M19.59 7.97L19.59 9.67\"/><g transform=\"matrix(0.09 -0.05 0 0.1 17.93 10.05)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"fl\" d=\"M8.77 17.29L5.62 15.47L5.62 10.57L8.77 12.39z\"/><path class=\"f\" d=\"M8.77 17.29L13.87 14.35L13.87 9.45L8.77 12.39z\"/><path class=\"ft\" d=\"M8.77 12.39L13.87 9.45L10.71 7.63L5.62 10.57z\"/><path class=\"fl\" d=\"M6.11 18.55L3.44 17.01L3.44 13.79L6.11 15.33z\"/><path class=\"f\" d=\"M6.11 18.55L8.29 17.29L8.29 14.07L6.11 15.33z\"/><path class=\"ft\" d=\"M6.11 15.33L8.29 14.07L5.62 12.53L3.44 13.79z\"/><g transform=\"matrix(0.11 0.06 0 0.09 3.44 13.79)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.06 -0.04 0 0.07 6.41 15.65)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.33 18.19)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 9.69 16.83)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 12.95 14.95)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M8.17 14L5.87 12.67L5.87 11.13L8.17 12.46z\"/><path class=\"f\" d=\"M8.17 14L9.08 13.48L9.08 11.94L8.17 12.46z\"/><path class=\"ft\" d=\"M8.17 12.46L9.08 11.94L6.77 10.61L5.87 11.13z\"/><g transform=\"matrix(0.14 -0.08 0 0.16 9.62 12.39)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g>",
      "fl-W5":"<path class=\"f\" d=\"M12 8.4L15.12 10.2L15.12 13.8L12 15.6L8.88 13.8L8.88 10.2z\"/><path class=\"ft\" d=\"M12 8.4L15.12 10.2L12 12L8.88 10.2z\"/><path class=\"fl\" d=\"M8.88 10.2L12 12L12 15.6L8.88 13.8z\"/><path d=\"M8.88 10.2L12 12L15.12 10.2M12 12L12 15.6\"/><path d=\"M3.2 12.6C3.4 17.4 7.4 20.6 12 20.6C15.4 20.6 18.2 19 19.8 16.6\"/><path d=\"M20.8 11.4C20.6 6.6 16.6 3.4 12 3.4C8.6 3.4 5.8 5 4.2 7.4\"/><path d=\"M17.47 17.75L19.8 16.6L19.63 19.19\"/><path d=\"M6.53 6.25L4.2 7.4L4.37 4.81\"/>",
      "art-B1":"<path class=\"f\" d=\"M10.5 19.35V20.15A1.5 0.87 0 0 0 13.5 20.15V19.35z\"/><ellipse class=\"f\" cx=\"12\" cy=\"19.35\" rx=\"1.5\" ry=\"0.87\"/><path class=\"f\" d=\"M9 17.85V19.35A3 1.73 0 0 0 15 19.35V17.85z\"/><ellipse class=\"f\" cx=\"12\" cy=\"17.85\" rx=\"3\" ry=\"1.73\"/><path class=\"f\" d=\"M9 16.35V17.85A3 1.73 0 0 0 15 17.85V16.35z\"/><ellipse class=\"f\" cx=\"12\" cy=\"16.35\" rx=\"3\" ry=\"1.73\"/><path class=\"f\" d=\"M9 14.85V16.35A3 1.73 0 0 0 15 16.35V14.85z\"/><ellipse class=\"f\" cx=\"12\" cy=\"14.85\" rx=\"3\" ry=\"1.73\"/><path class=\"f\" d=\"M8.4 13.05A6.2 6.2 0 1 1 15.6 13.05L15 14.85L9 14.85z\"/><g transform=\"matrix(0.3 -0.18 0 0.35 8.36 5.9)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g>",
      "art-B2":"<path class=\"fl\" d=\"M11.13 18.35L10.09 17.75L10.09 15.55L11.13 16.15z\"/><path class=\"f\" d=\"M11.13 18.35L13.9 16.75L13.9 14.55L11.13 16.15z\"/><path class=\"ft\" d=\"M11.13 16.15L13.9 14.55L12.86 13.95L10.09 15.55z\"/><path class=\"fl\" d=\"M8.1 18.2L7.06 17.6L7.06 8.6L8.1 9.2z\"/><path class=\"f\" d=\"M8.1 18.2L17.11 13L17.11 4L8.1 9.2z\"/><path class=\"ft\" d=\"M8.1 9.2L17.11 4L16.07 3.4L7.06 8.6z\"/><g transform=\"matrix(0.32 -0.19 0 0.32 8.71 9.55)\"><path d=\"M10 3.5L16.5 7.2V14.6L10 18.3L3.5 14.6V7.2z\"/><path d=\"M3.5 7.2L10 10.9L16.5 7.2M10 10.9V18.3\"/><circle cx=\"18.2\" cy=\"17.2\" r=\"4.2\"/><path d=\"M16.2 17.2L17.8 18.8L20.3 15.8\"/></g>",
      "art-B3":"<path class=\"fl\" d=\"M6.6 20.6L6.31 20.43L6.31 9.43L6.6 9.6z\"/><path class=\"f\" d=\"M6.6 20.6L15.26 15.6L15.26 4.6L6.6 9.6z\"/><path class=\"ft\" d=\"M6.6 9.6L15.26 4.6L14.97 4.43L6.31 9.43z\"/><g transform=\"matrix(0.29 -0.17 0 0.39 7.47 9.98)\"><path d=\"M12 3L14.7 8.8L21 9.6L16.4 14L17.6 20.3L12 17.2L6.4 20.3L7.6 14L3 9.6L9.3 8.8z\" stroke-dasharray=\"2 1.6\"/></g><path class=\"f\" d=\"M17.24 11.35L18.64 12.15L14.04 17.55L12.04 18.15L12.84 15.95z\"/><path d=\"M14.04 17.55L12.84 15.95\"/>",
      "art-B4":"<path class=\"fl\" d=\"M14.14 15L11.02 13.2L11.02 10L14.14 11.8z\"/><path class=\"f\" d=\"M14.14 15L17.6 13L17.6 9.8L14.14 11.8z\"/><path class=\"ft\" d=\"M14.14 11.8L17.6 9.8L14.49 8L11.02 10z\"/><g transform=\"matrix(0.08 -0.05 0 0.1 14.87 11.82)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g><path class=\"fl\" d=\"M9.98 17.4L7.38 15.9L7.38 6.9L9.98 8.4z\"/><path class=\"f\" d=\"M9.98 17.4L12.93 15.7L12.93 6.7L9.98 8.4z\"/><path class=\"ft\" d=\"M9.98 8.4L12.93 6.7L10.33 5.2L7.38 6.9z\"/><g transform=\"matrix(0.1 -0.06 0 0.11 10.28 11.37)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g><path class=\"fl\" d=\"M3.4 21.2L-0.41 19L-0.41 15.2L3.4 17.4z\"/><path class=\"f\" d=\"M3.4 21.2L8.94 18L8.94 14.2L3.4 17.4z\"/><path class=\"ft\" d=\"M3.4 17.4L8.94 14.2L5.13 12L-0.41 15.2z\"/><g transform=\"matrix(0.1 -0.06 0 0.11 4.99 17.02)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g>",
      "art-B5":"<circle cx=\"12\" cy=\"12\" r=\"9.2\" stroke-dasharray=\"3 2\"/><g transform=\"translate(12 5.2) scale(0.34) translate(-12 -12)\"><path d=\"M9 18H15M10 21H14M12 2.5A6.2 6.2 0 0 0 8 13.5C8.8 14.3 9.2 15.2 9.2 16.3H14.8C14.8 15.2 15.2 14.3 16 13.5A6.2 6.2 0 0 0 12 2.5z\"/></g><g transform=\"translate(19.6 12) scale(0.36) translate(-12 -12)\"><path d=\"M5.5 2.5H14.5L19 7V21.5H5.5z\"/><path d=\"M14.5 2.5V7H19\"/><path d=\"M8.5 11H16M8.5 14.5H16M8.5 18H13\"/></g><g transform=\"translate(12 19) scale(0.34) translate(-12 -12)\"><path d=\"M14 4L20 10L17 13L11 7z\"/><path d=\"M12.5 8.5L4 17L7 20L15.5 11.5\"/></g><g transform=\"translate(4.4 12) scale(0.32) translate(-12 -12)\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/></g><path class=\"f\" d=\"M12 9.7L13.99 10.85L13.99 13.15L12 14.3L10.01 13.15L10.01 10.85z\"/><path class=\"ft\" d=\"M12 9.7L13.99 10.85L12 12L10.01 10.85z\"/><path class=\"fl\" d=\"M10.01 10.85L12 12L12 14.3L10.01 13.15z\"/><path d=\"M10.01 10.85L12 12L13.99 10.85M12 12L12 14.3\"/>",
      "art-S1":"<path class=\"fl\" d=\"M8 20.5L4.54 18.5L4.54 17.5L8 19.5z\"/><path class=\"f\" d=\"M8 20.5L12.33 18L12.33 17L8 19.5z\"/><path class=\"ft\" d=\"M8 19.5L12.33 17L8.87 15L4.54 17.5z\"/><path d=\"M8.43 17.25L8.43 5.75\"/><path class=\"f\" d=\"M8.43 5.65L15.36 1.65L15.36 7.45L8.43 11.45z\"/><g transform=\"matrix(0.2 -0.12 0 0.19 9.47 5.75)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g><g class=\"f\" transform=\"translate(8.43 2.15) scale(0.34) translate(-12 -12)\"><path d=\"M9 18H15M10 21H14M12 2.5A6.2 6.2 0 0 0 8 13.5C8.8 14.3 9.2 15.2 9.2 16.3H14.8C14.8 15.2 15.2 14.3 16 13.5A6.2 6.2 0 0 0 12 2.5z\"/></g>",
      "art-S2":"<path class=\"f\" d=\"M6 19.5L18.12 12.5L9.46 7.5L-2.66 14.5z\"/><path d=\"M8.42 18.1L-0.24 13.1\"/><path d=\"M4.27 18.5L16.39 11.5\"/><path d=\"M10.85 16.7L2.19 11.7\"/><path d=\"M2.54 17.5L14.66 10.5\"/><path d=\"M13.27 15.3L4.61 10.3\"/><path d=\"M0.8 16.5L12.93 9.5\"/><path d=\"M15.7 13.9L7.04 8.9\"/><path d=\"M-0.93 15.5L11.2 8.5\"/><path class=\"fl\" d=\"M6.43 16.75L3.4 15L3.4 11L6.43 12.75z\"/><path class=\"f\" d=\"M6.43 16.75L12.5 13.25L12.5 9.25L6.43 12.75z\"/><path class=\"ft\" d=\"M6.43 12.75L12.5 9.25L9.46 7.5L3.4 11z\"/><path stroke-dasharray=\"1 1\" d=\"M6.43 12.75L3.4 11\"/><path d=\"M6 19L6 12.5\"/><path d=\"M6 19L9.9 16.75\"/>",
      "art-S3":"<path d=\"M6.96 15.5L7.82 21.8\"/><path d=\"M13.19 11.9L17.18 16.4\"/><path d=\"M9.9 10.9L7.82 16.4\"/><path class=\"fl\" d=\"M5.4 17L4.79 16.65L4.79 7.65L5.4 8z\"/><path class=\"f\" d=\"M5.4 17L15.79 11L15.79 2L5.4 8z\"/><path class=\"ft\" d=\"M5.4 8L15.79 2L15.19 1.65L4.79 7.65z\"/><g transform=\"matrix(0.38 -0.22 0 0.32 6.02 8.36)\"><path d=\"M3.5 3.5H11.5V11.5H3.5zM12.5 3.5H20.5V11.5H12.5zM3.5 12.5H11.5V20.5H3.5zM12.5 12.5H20.5V20.5H12.5z\"/><path d=\"M3.5 10L6.5 6.5L9 9L10.5 7.5L11.5 8.5\"/><circle cx=\"8.4\" cy=\"5.6\" r=\"0.9\"/><path d=\"M14 18.5V15M16.5 18.5V14M19 18.5V16\"/><path d=\"M13 7.5Q15 5 17 7.5T20 7\"/></g>",
      "art-S4":"<path class=\"fl\" d=\"M1.88 17.8L1.19 17.4L1.19 8.4L1.88 8.8z\"/><path class=\"f\" d=\"M1.88 17.8L11.58 12.2L11.58 3.2L1.88 8.8z\"/><path class=\"ft\" d=\"M1.88 8.8L11.58 3.2L10.89 2.8L1.19 8.4z\"/><g transform=\"matrix(0.3 -0.18 0 0.27 3.09 9.3)\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5L13.2 10.8L16.6 11L14 13.2L14.9 16.5L12 14.6L9.1 16.5L10 13.2L7.4 11L10.8 10.8z\"/></g><path class=\"fl\" d=\"M3.61 19.6L3.09 19.3L3.09 12.9L3.61 13.2z\"/><path class=\"f\" d=\"M3.61 19.6L5.87 18.3L5.87 11.9L3.61 13.2z\"/><path class=\"ft\" d=\"M3.61 13.2L5.87 11.9L5.35 11.6L3.09 12.9z\"/><path class=\"fl\" d=\"M12.27 14.6L11.75 14.3L11.75 7.9L12.27 8.2z\"/><path class=\"f\" d=\"M12.27 14.6L14.53 13.3L14.53 6.9L12.27 8.2z\"/><path class=\"ft\" d=\"M12.27 8.2L14.53 6.9L14.01 6.6L11.75 7.9z\"/><g transform=\"matrix(0.09 -0.05 0 0.21 3.61 14)\"><path d=\"M5 2Q8 12 5 22M12 2Q15 12 12 22M19 2Q22 12 19 22\"/></g><g transform=\"matrix(0.09 -0.05 0 0.21 12.27 9)\"><path d=\"M5 2Q8 12 5 22M12 2Q15 12 12 22M19 2Q22 12 19 22\"/></g>",
      "art-S5":"<path class=\"f\" d=\"M6.12 6.56L7.17 8.51L9.58 7.47L7.81 10.4L8.3 12.85L6.12 12.72L3.95 15.36L4.44 12.35L2.67 11.46L5.07 9.73z\"/><path d=\"M6.9 7.01L6.12 6.56\"/><path d=\"M7.95 8.96L7.17 8.51\"/><path d=\"M10.36 7.92L9.58 7.47\"/><path d=\"M8.59 10.85L7.81 10.4\"/><path d=\"M9.08 13.3L8.3 12.85\"/><path d=\"M6.9 13.17L6.12 12.72\"/><path d=\"M4.73 15.81L3.95 15.36\"/><path d=\"M5.21 12.8L4.44 12.35\"/><path d=\"M3.45 11.91L2.67 11.46\"/><path d=\"M5.85 10.18L5.07 9.73\"/><path class=\"f\" d=\"M6.9 7.01L7.95 8.96L10.36 7.92L8.59 10.85L9.08 13.3L6.9 13.17L4.73 15.81L5.21 12.8L3.45 11.91L5.85 10.18z\"/><g class=\"f\" transform=\"translate(19.4 5.8) scale(0.46) translate(-12 -12)\"><path d=\"M20.5 3.5L11.5 12.5\"/><path d=\"M11.5 12.5C9 11.5 6.5 13 6.5 16C6.5 18 5 19 3.5 19.5C7 21.5 12.5 21 12.5 16.5C12.5 15 12.2 13.7 11.5 12.5z\"/></g><g class=\"f\" transform=\"translate(18.4 17.8) scale(0.5) translate(-12 -12)\"><path d=\"M14 4L20 10L17 13L11 7z\"/><path d=\"M12.5 8.5L4 17L7 20L15.5 11.5\"/></g>",
      "art-S6":"<path class=\"fl\" d=\"M5 20.4L0.67 17.9L0.67 11.9L5 14.4z\"/><path class=\"f\" d=\"M5 20.4L15.39 14.4L15.39 8.4L5 14.4z\"/><path class=\"ft\" d=\"M5 14.4L15.39 8.4L11.06 5.9L0.67 11.9z\"/><g transform=\"matrix(0.27 -0.16 0 0.21 6.91 13.8)\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 5.5L13.8 10L18.5 10.3L14.9 13.3L16.1 17.9L12 15.3L7.9 17.9L9.1 13.3L5.5 10.3L10.2 10z\"/></g><path class=\"fl\" d=\"M5 14.4L0.67 11.9L0.67 11.3L5 13.8z\"/><path class=\"f\" d=\"M5 14.4L15.39 8.4L15.39 7.8L5 13.8z\"/><path class=\"ft\" d=\"M5 13.8L15.39 7.8L11.06 5.3L0.67 11.3z\"/>",
      "art-S7":"<circle cx=\"12\" cy=\"10.5\" r=\"6.2\"/><path d=\"M12 5.2L13.4 9.2L17.6 9.3L14.3 11.8L15.4 15.8L12 13.5L8.6 15.8L9.7 11.8L6.4 9.3L10.6 9.2z\"/><path d=\"M12 1V2.4M2.5 3.6L3.7 4.8M21.5 3.6L20.3 4.8M1 10.5H2.4M23 10.5H21.6\"/><path d=\"M8.4 17.6V20.6M15.6 17.6V20.6\" stroke-width=\"1\"/><path d=\"M3 22H21\" stroke-dasharray=\"1 1.5\"/>",
      "art-S8":"<path class=\"fl\" d=\"M6 20.6L4.44 19.7L4.44 9.3L6 10.2z\"/><path class=\"f\" d=\"M6 20.6L7.56 19.7L7.56 9.3L6 10.2z\"/><path class=\"ft\" d=\"M6 10.2L7.56 9.3L6 8.4L4.44 9.3z\"/><path class=\"fl\" d=\"M15.35 15.2L13.79 14.3L13.79 3.9L15.35 4.8z\"/><path class=\"f\" d=\"M15.35 15.2L16.91 14.3L16.91 3.9L15.35 4.8z\"/><path class=\"ft\" d=\"M15.35 4.8L16.91 3.9L15.35 3L13.79 3.9z\"/><path class=\"fl\" d=\"M6 12L4.44 11.1L4.44 8.7L6 9.6z\"/><path class=\"f\" d=\"M6 12L16.91 5.7L16.91 3.3L6 9.6z\"/><path class=\"ft\" d=\"M6 9.6L16.91 3.3L15.35 2.4L4.44 8.7z\"/><g transform=\"matrix(0.32 -0.19 0 0.08 7.56 8.9)\"><path d=\"M2 12H22\" stroke-dasharray=\"3 2\"/><path d=\"M5 5L8 19M10 5V19M14 5V19M19 5L16 19\"/></g><circle class=\"f\" cx=\"11.89\" cy=\"15.35\" r=\"0.86\"/><path class=\"f\" d=\"M10.46 18.8V17.07Q10.46 16.25 11.89 16.25Q13.31 16.25 13.31 17.07V18.8z\"/><path d=\"M11.33 18.8V20.45 M12.45 18.8V20.45\"/><circle class=\"f\" cx=\"13.79\" cy=\"14.25\" r=\"0.86\"/><path class=\"f\" d=\"M12.37 17.7V15.98Q12.37 15.15 13.79 15.15Q15.22 15.15 15.22 15.98V17.7z\"/><path d=\"M13.23 17.7V19.35 M14.36 17.7V19.35\"/>",
      "art-S9":"<path class=\"fl\" d=\"M15.41 15.4L13.15 14.1L13.15 11.9L15.41 13.2z\"/><path class=\"f\" d=\"M15.41 15.4L18.35 13.7L18.35 11.5L15.41 13.2z\"/><path class=\"ft\" d=\"M15.41 13.2L18.35 11.5L16.1 10.2L13.15 11.9z\"/><path d=\"M15.75 11.7V8.5\"/><ellipse class=\"f\" cx=\"15.75\" cy=\"6.5\" rx=\"2.0\" ry=\"2.3\"/><ellipse class=\"f\" cx=\"13.75\" cy=\"8.2\" rx=\"1.6\" ry=\"1.9\"/><ellipse class=\"f\" cx=\"17.75\" cy=\"8.2\" rx=\"1.6\" ry=\"1.9\"/><path d=\"M5.53 18.5V11.9\"/><ellipse class=\"f\" cx=\"5.53\" cy=\"14.1\" rx=\"3.0\" ry=\"1.5\"/><path class=\"f\" d=\"M-0.47 9.3Q1.13 4.5 5.53 4.1Q9.93 4.5 11.53 9.3z\"/><path d=\"M5.53 4.1L2.73 8.9M5.53 4.1L8.33 8.9\"/>",
      "art-W1":"<path class=\"fl\" d=\"M7 22.4L6.71 22.23L6.71 14.23L7 14.4z\"/><path class=\"f\" d=\"M7 22.4L14.45 18.1L14.45 10.1L7 14.4z\"/><path class=\"ft\" d=\"M7 14.4L14.45 10.1L14.15 9.93L6.71 14.23z\"/><g transform=\"matrix(0.25 -0.14 0 0.28 7.74 14.61)\"><path d=\"M3 4H21M3 9H21M3 14H21M3 19H12\"/></g><g class=\"f\" transform=\"translate(11.12 4.05) scale(0.46) translate(-12 -12)\"><path d=\"M9 18H15M10 21H14M12 2.5A6.2 6.2 0 0 0 8 13.5C8.8 14.3 9.2 15.2 9.2 16.3H14.8C14.8 15.2 15.2 14.3 16 13.5A6.2 6.2 0 0 0 12 2.5z\"/></g>",
      "art-W2":"<path d=\"M4.63 16.27L5.69 21.77\"/><path d=\"M9.12 13.67L12.42 17.89\"/><path d=\"M6.72 12.72L4.85 17.4\"/><path class=\"fl\" d=\"M3.6 17.4L3.05 17.08L3.05 9.88L3.6 10.2z\"/><path class=\"f\" d=\"M3.6 17.4L11.08 13.08L11.08 5.88L3.6 10.2z\"/><path class=\"ft\" d=\"M3.6 10.2L11.08 5.88L10.54 5.57L3.05 9.88z\"/><g transform=\"matrix(0.27 -0.16 0 0.25 4.05 10.52)\"><path d=\"M3 3H11V11H3zM13 3H21V11H13zM3 13H11V21H3z\"/><path d=\"M3 9.5L5.8 6L8 8.4L9.4 7L11 8.5\"/><path d=\"M13 7Q15 4.6 17 7T21 6.5\"/></g><path class=\"f\" d=\"M19 12.8L22.29 14.7L22.29 18.5L19 20.4L15.71 18.5L15.71 14.7z\"/><path class=\"ft\" d=\"M19 12.8L22.29 14.7L19 16.6L15.71 14.7z\"/><path class=\"fl\" d=\"M15.71 14.7L19 16.6L19 20.4L15.71 18.5z\"/><path d=\"M15.71 14.7L19 16.6L22.29 14.7M19 16.6L19 20.4\"/><path d=\"M15.6 12.8L19 14.8L22.4 12.8\" stroke-dasharray=\"1 1\"/>",
      "art-W3":"<path class=\"fl\" d=\"M4.6 20.8L4.31 20.63L4.31 9.63L4.6 9.8z\"/><path class=\"f\" d=\"M4.6 20.8L12.22 16.4L12.22 5.4L4.6 9.8z\"/><path class=\"ft\" d=\"M4.6 9.8L12.22 5.4L11.93 5.23L4.31 9.63z\"/><g transform=\"matrix(0.25 -0.15 0 0.39 5.36 10.24)\"><path d=\"M3 4H21M3 9H21M3 14H21M3 19H13\"/></g><g transform=\"translate(10.14 14.4)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"3.2\"/><path d=\"M-1.6 0.2L-0.4 1.4L1.8 -1.4\"/></g><path class=\"f\" d=\"M14.55 15V15.9A1.8 0.85 0 0 0 18.15 15.9V15z\"/><ellipse class=\"f\" cx=\"16.35\" cy=\"15\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M14.55 14.05V14.95A1.8 0.85 0 0 0 18.15 14.95V14.05z\"/><ellipse class=\"f\" cx=\"16.35\" cy=\"14.05\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M14.55 13.1V14A1.8 0.85 0 0 0 18.15 14V13.1z\"/><ellipse class=\"f\" cx=\"16.35\" cy=\"13.1\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M14.55 12.15V13.05A1.8 0.85 0 0 0 18.15 13.05V12.15z\"/><ellipse class=\"f\" cx=\"16.35\" cy=\"12.15\" rx=\"1.8\" ry=\"0.85\"/>",
      "art-W4":"<path d=\"M9.6 13.5L9.6 6.9\"/><path d=\"M1.8 18L1.8 11.4\"/><path d=\"M1.8 11.4L9.6 6.9\"/><path d=\"M9.6 6.9L13.06 8.9\"/><path d=\"M1.8 11.4L5.27 13.4\"/><path d=\"M5.27 20L5.27 13.4\"/><path d=\"M13.06 15.5L13.06 8.9\"/><path d=\"M5.27 13.4L13.06 8.9\"/><path d=\"M5.27 20L13.06 8.9\"/><path d=\"M5.27 13.4L13.06 15.5\"/><g class=\"f\" transform=\"translate(19.4 6) scale(0.46) translate(-12 -12)\"><path d=\"M14 4L20 10L17 13L11 7z\"/><path d=\"M12.5 8.5L4 17L7 20L15.5 11.5\"/></g><path class=\"f\" d=\"M13.44 17.77L22.45 16.24 L22.45 19.81L13.44 20.23z\"/><path d=\"M13.44 20.23L14.63 21L15.82 20.15L17.01 20.92L18.2 20.07L19.39 20.83L20.58 19.9L21.77 20.66\"/><path class=\"f\" d=\"M22.45 15.73L25 15.22L25 19.13L22.45 19.81z\"/>",
      "art-W5":"<path class=\"fl\" d=\"M9.38 16.16L5.51 13.93L5.51 7.91L9.38 10.14z\"/><path class=\"f\" d=\"M9.38 16.16L16.53 12.03L16.53 6.01L9.38 10.14z\"/><path class=\"ft\" d=\"M9.38 10.14L16.53 6.01L12.66 3.78L5.51 7.91z\"/><path class=\"fl\" d=\"M6.1 17.71L2.83 15.82L2.83 11.86L6.1 13.75z\"/><path class=\"f\" d=\"M6.1 17.71L8.78 16.16L8.78 12.21L6.1 13.75z\"/><path class=\"ft\" d=\"M6.1 13.75L8.78 12.21L5.51 10.31L2.83 11.86z\"/><g transform=\"matrix(0.14 0.08 0 0.11 2.83 11.86)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.08 -0.04 0 0.09 6.47 14.14)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.61 17.27)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 10.67 15.5)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.24 12.86)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.27 -0.16 0 0.19 9.83 10.92)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g>",
      "bar-B1":"<path class=\"fl\" d=\"M10.94 14.9L7.13 12.7L7.13 8.9L10.94 11.1z\"/><path class=\"f\" d=\"M10.94 14.9L13.72 13.3L13.72 9.5L10.94 11.1z\"/><path class=\"ft\" d=\"M10.94 11.1L13.72 9.5L9.91 7.3L7.13 8.9z\"/><path class=\"fl\" d=\"M8 20L5.06 18.3L5.06 14.5L8 16.2z\"/><path class=\"f\" d=\"M8 20L10.94 18.3L10.94 14.5L8 16.2z\"/><path class=\"ft\" d=\"M8 16.2L10.94 14.5L8 12.8L5.06 14.5z\"/><g transform=\"matrix(0.09 -0.05 0 0.12 8.43 16.45)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M10.94 18.3L8 16.6L8 12.8L10.94 14.5z\"/><path class=\"f\" d=\"M10.94 18.3L13.89 16.6L13.89 12.8L10.94 14.5z\"/><path class=\"ft\" d=\"M10.94 14.5L13.89 12.8L10.94 11.1L8 12.8z\"/><g transform=\"matrix(0.09 -0.05 0 0.12 11.38 14.75)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M13.89 16.6L10.94 14.9L10.94 11.1L13.89 12.8z\"/><path class=\"f\" d=\"M13.89 16.6L16.66 15L16.66 11.2L13.89 12.8z\"/><path class=\"ft\" d=\"M13.89 12.8L16.66 11.2L13.72 9.5L10.94 11.1z\"/><g transform=\"matrix(0.08 -0.05 0 0.12 14.32 13.05)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path d=\"M9.56 20.9L18.22 15.9\"/><path d=\"M8.95 20.55L10.17 21.25\"/><path d=\"M17.61 15.55L18.83 16.25\"/>",
      "bar-B2":"<circle cx=\"13\" cy=\"13.5\" r=\"8.4\"/><path d=\"M10.5 2.4H15.5M13 2.4V5.2M19.4 5.4L21 3.8\"/><g transform=\"translate(13 13.5) scale(0.52) translate(-12 -12)\"><path d=\"M13 2L4 13.5H11L10 22L20 10H13z\"/></g><path d=\"M0.8 8H4M0.8 12.4H3.2M0.8 16.8H4\"/>",
      "bar-B3":"<path class=\"fl\" d=\"M6.4 20.4L2.42 18.1L2.42 12.7L6.4 15z\"/><path class=\"f\" d=\"M6.4 20.4L15.93 14.9L15.93 9.5L6.4 15z\"/><path class=\"ft\" d=\"M6.4 15L15.93 9.5L11.94 7.2L2.42 12.7z\"/><g transform=\"matrix(0.35 -0.2 0 0.18 6.92 15.2)\"><path d=\"M2 15Q6 5 12 12T22 7V21H2z\"/><circle cx=\"17\" cy=\"6\" r=\"2.6\"/></g><path class=\"fl\" d=\"M16.97 14.3L16.53 14.05L16.53 12.55L16.97 12.8z\"/><path class=\"f\" d=\"M16.97 14.3L18.87 13.2L18.87 11.7L16.97 12.8z\"/><path class=\"ft\" d=\"M16.97 12.8L18.87 11.7L18.44 11.45L16.53 12.55z\"/><path class=\"fl\" d=\"M16.97 12.5L16.53 12.25L16.53 10.75L16.97 11z\"/><path class=\"f\" d=\"M16.97 12.5L18.87 11.4L18.87 9.9L16.97 11z\"/><path class=\"ft\" d=\"M16.97 11L18.87 9.9L18.44 9.65L16.53 10.75z\"/><path class=\"fl\" d=\"M16.97 10.7L16.53 10.45L16.53 8.95L16.97 9.2z\"/><path class=\"f\" d=\"M16.97 10.7L18.87 9.6L18.87 8.1L16.97 9.2z\"/><path class=\"ft\" d=\"M16.97 9.2L18.87 8.1L18.44 7.85L16.53 8.95z\"/><g class=\"f\" transform=\"translate(9.17 9.5) scale(0.44) translate(-12 -12)\"><path d=\"M20.5 3.5L11.5 12.5\"/><path d=\"M11.5 12.5C9 11.5 6.5 13 6.5 16C6.5 18 5 19 3.5 19.5C7 21.5 12.5 21 12.5 16.5C12.5 15 12.2 13.7 11.5 12.5z\"/></g>",
      "bar-B4":"<path class=\"fl\" d=\"M2.8 18.5L1.94 18L1.94 9.6L2.8 10.1z\"/><path class=\"f\" d=\"M2.8 18.5L11.98 13.2L11.98 4.8L2.8 10.1z\"/><path class=\"ft\" d=\"M2.8 10.1L11.98 4.8L11.12 4.3L1.94 9.6z\"/><path d=\"M2.8 15.5L11.98 10.2\"/><path d=\"M2.8 13.1L11.98 7.8\"/><path class=\"f\" d=\"M3.22 12.6V10.95Q3.22 10.74 3.47 10.5V9.6H3.87V10.5Q4.12 10.74 4.12 10.95V12.6z\"/><path class=\"f\" d=\"M4.6 11.8V10.15Q4.6 9.94 4.86 9.7V8.8H5.25V9.7Q5.5 9.94 5.5 10.15V11.8z\"/><path class=\"f\" d=\"M6.51 10.7V9.05Q6.51 8.84 6.76 8.6V7.7H7.16V8.6Q7.41 8.84 7.41 9.05V10.7z\"/><path class=\"f\" d=\"M7.89 9.9V8.25Q7.89 8.04 8.15 7.8V6.9H8.54V7.8Q8.79 8.04 8.79 8.25V9.9z\"/><path class=\"f\" d=\"M9.63 8.9V7.25Q9.63 7.04 9.88 6.8V5.9H10.27V6.8Q10.53 7.04 10.53 7.25V8.9z\"/><path class=\"f\" d=\"M3.91 14.6V13.39Q3.91 13.24 4.16 13.06V12.4H4.56V13.06Q4.81 13.24 4.81 13.39V14.6z\"/><path class=\"f\" d=\"M6.16 13.3V12.09Q6.16 11.94 6.41 11.76V11.1H6.81V11.76Q7.06 11.94 7.06 12.09V13.3z\"/><path class=\"f\" d=\"M8.76 11.8V10.59Q8.76 10.44 9.01 10.26V9.6H9.41V10.26Q9.66 10.44 9.66 10.59V11.8z\"/><path class=\"fl\" d=\"M5.4 20.6L2.63 19L2.63 15L5.4 16.6z\"/><path class=\"f\" d=\"M5.4 20.6L15.79 14.6L15.79 10.6L5.4 16.6z\"/><path class=\"ft\" d=\"M5.4 16.6L15.79 10.6L13.02 9L2.63 15z\"/><g transform=\"matrix(0.22 -0.12 0 0.13 5.92 16.7)\"><path d=\"M2 4H22M4 4V9M9 4V9M14 4V9M19 4V9\"/></g><g transform=\"matrix(0.12 -0.07 0 0.1 12.33 13.2)\"><path d=\"M8 3V8M16 3V8M6 8H18V12A6 6 0 0 1 6 12zM12 18V22\"/></g><path d=\"M7.48 6.4V4.8M5.68 5.6L4.88 4.4M9.28 5.6L10.08 4.4\"/>",
      "bar-B5":"<circle class=\"f\" cx=\"6.65\" cy=\"6.7\" r=\"1.15\"/><path class=\"f\" d=\"M4.75 11.3V9Q4.75 7.9 6.65 7.9Q8.55 7.9 8.55 9V11.3z\"/><path d=\"M5.9 11.3V13.5 M7.4 11.3V13.5\"/><path class=\"fl\" d=\"M4.4 20.4L0.42 18.1L0.42 12.7L4.4 15z\"/><path class=\"f\" d=\"M4.4 20.4L13.06 15.4L13.06 10L4.4 15z\"/><path class=\"ft\" d=\"M4.4 15L13.06 10L9.08 7.7L0.42 12.7z\"/><g transform=\"matrix(0.32 -0.19 0 0.18 4.83 15.25)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M8 3V21\"/><path d=\"M15 3V21\"/></g><path class=\"f\" d=\"M8.16 6.72H11.04L9.6 9.06z\"/><path d=\"M9.6 9.06V11.04M8.7 11.04H10.5\"/><g class=\"f\" transform=\"translate(16.31 11.5) scale(0.38) translate(-12 -12)\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/></g><g transform=\"translate(16.31 7.1) scale(0.32) translate(-12 -12)\"><path d=\"M13 2L4 13.5H11L10 22L20 10H13z\"/></g>",
      "bar-S1":"<path class=\"fl\" d=\"M5.4 20.6L2.28 18.8L2.28 15.2L5.4 17z\"/><path class=\"f\" d=\"M5.4 20.6L8.86 18.6L8.86 15L5.4 17z\"/><path class=\"ft\" d=\"M5.4 17L8.86 15L5.75 13.2L2.28 15.2z\"/><g transform=\"matrix(0.11 -0.06 0 0.11 5.83 17.25)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M8.86 18.6L5.75 16.8L5.75 13.2L8.86 15z\"/><path class=\"f\" d=\"M8.86 18.6L12.33 16.6L12.33 13L8.86 15z\"/><path class=\"ft\" d=\"M8.86 15L12.33 13L9.21 11.2L5.75 13.2z\"/><g transform=\"matrix(0.11 -0.06 0 0.11 9.3 15.25)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M13.02 10.4L9.9 8.6L9.9 5L13.02 6.8z\"/><path class=\"f\" d=\"M13.02 10.4L16.49 8.4L16.49 4.8L13.02 6.8z\"/><path class=\"ft\" d=\"M13.02 6.8L16.49 4.8L13.37 3L9.9 5z\"/><g transform=\"matrix(0.11 -0.06 0 0.11 13.45 7.05)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path d=\"M13.19 8.5V10.9M12.29 10L13.19 10.9L14.09 10\"/>",
      "bar-S2":"<path class=\"fl\" d=\"M8 20.4L6.09 19.3L6.09 8.9L8 10z\"/><path class=\"f\" d=\"M8 20.4L15.79 15.9L15.79 5.5L8 10z\"/><path class=\"ft\" d=\"M8 10L15.79 5.5L13.89 4.4L6.09 8.9z\"/><path d=\"M8 17L15.79 12.5\"/><path d=\"M8 13.6L15.79 9.1\"/><path class=\"f\" d=\"M8.91 19.6V18.06Q8.91 17.86 9.18 17.64V16.8H9.59V17.64Q9.86 17.86 9.86 18.06V19.6z\"/><path class=\"f\" d=\"M10.64 18.6V17.06Q10.64 16.86 10.91 16.64V15.8H11.33V16.64Q11.59 16.86 11.59 17.06V18.6z\"/><path class=\"f\" d=\"M12.37 17.6V16.06Q12.37 15.86 12.64 15.64V14.8H13.06V15.64Q13.32 15.86 13.32 16.06V17.6z\"/><path class=\"f\" d=\"M14.11 16.6V15.06Q14.11 14.86 14.37 14.64V13.8H14.79V14.64Q15.06 14.86 15.06 15.06V16.6z\"/><path class=\"f\" d=\"M8.91 16.2V14.66Q8.91 14.46 9.18 14.24V13.4H9.59V14.24Q9.86 14.46 9.86 14.66V16.2z\"/><path class=\"f\" d=\"M10.64 15.2V13.66Q10.64 13.46 10.91 13.24V12.4H11.33V13.24Q11.59 13.46 11.59 13.66V15.2z\"/><path class=\"f\" d=\"M12.37 14.2V12.66Q12.37 12.46 12.64 12.24V11.4H13.06V12.24Q13.32 12.46 13.32 12.66V14.2z\"/><path class=\"f\" d=\"M14.11 13.2V11.66Q14.11 11.46 14.37 11.24V10.4H14.79V11.24Q15.06 11.46 15.06 11.66V13.2z\"/><path class=\"f\" d=\"M8.91 12.8V11.26Q8.91 11.06 9.18 10.84V10H9.59V10.84Q9.86 11.06 9.86 11.26V12.8z\"/><path class=\"f\" d=\"M10.64 11.8V10.26Q10.64 10.06 10.91 9.84V9H11.33V9.84Q11.59 10.06 11.59 10.26V11.8z\"/><path class=\"f\" d=\"M12.37 10.8V9.26Q12.37 9.06 12.64 8.84V8H13.06V8.84Q13.32 9.06 13.32 9.26V10.8z\"/><path class=\"f\" d=\"M14.11 9.8V8.26Q14.11 8.06 14.37 7.84V7H14.79V7.84Q15.06 8.06 15.06 8.26V9.8z\"/><path stroke-dasharray=\"1 1\" d=\"M8.52 17.1L15.97 12.8\"/><path d=\"M7.83 17.1L6.61 17M15.97 12.4L17.18 10.9\"/><path d=\"M7.83 13.7L6.61 13.6M15.97 9L17.18 7.5\"/><path d=\"M7.83 10.1L6.61 10M15.97 5.4L17.18 3.9\"/>",
      "bar-S3":"<path class=\"fl\" d=\"M12.33 12.8L10.42 11.7L10.42 9.9L12.33 11z\"/><path class=\"f\" d=\"M12.33 12.8L14.23 11.7L14.23 9.9L12.33 11z\"/><path class=\"ft\" d=\"M12.33 11L14.23 9.9L12.33 8.8L10.42 9.9z\"/><path d=\"M12.33 9.9V6.9\"/><ellipse class=\"f\" cx=\"12.33\" cy=\"5.1\" rx=\"1.8\" ry=\"2.0\"/><ellipse class=\"f\" cx=\"10.53\" cy=\"6.7\" rx=\"1.4\" ry=\"1.6\"/><ellipse class=\"f\" cx=\"14.13\" cy=\"6.7\" rx=\"1.4\" ry=\"1.6\"/><path class=\"fl\" d=\"M0.55 17.2L-1.01 16.3L-1.01 12.5L0.55 13.4z\"/><path class=\"f\" d=\"M0.55 17.2L8.34 12.7L8.34 8.9L0.55 13.4z\"/><path class=\"ft\" d=\"M0.55 13.4L8.34 8.9L6.79 8L-1.01 12.5z\"/><path class=\"fl\" d=\"M2.46 18.3L0.38 17.1L0.38 15.2L2.46 16.4z\"/><path class=\"f\" d=\"M2.46 18.3L10.25 13.8L10.25 11.9L2.46 16.4z\"/><path class=\"ft\" d=\"M2.46 16.4L10.25 11.9L8.17 10.7L0.38 15.2z\"/><path class=\"fl\" d=\"M2.46 16.97L0.38 15.77L0.38 14.06L2.46 15.26z\"/><path class=\"f\" d=\"M2.46 16.97L3.6 16.31L3.6 14.6L2.46 15.26z\"/><path class=\"ft\" d=\"M2.46 15.26L3.6 14.6L1.52 13.4L0.38 14.06z\"/><path class=\"fl\" d=\"M9.11 13.13L7.03 11.93L7.03 10.22L9.11 11.42z\"/><path class=\"f\" d=\"M9.11 13.13L10.25 12.47L10.25 10.76L9.11 11.42z\"/><path class=\"ft\" d=\"M9.11 11.42L10.25 10.76L8.17 9.56L7.03 10.22z\"/><path class=\"fl\" d=\"M9.21 19.4L7.48 18.4L7.48 16.8L9.21 17.8z\"/><path class=\"f\" d=\"M9.21 19.4L12.67 17.4L12.67 15.8L9.21 17.8z\"/><path class=\"ft\" d=\"M9.21 17.8L12.67 15.8L10.94 14.8L7.48 16.8z\"/>",
      "bar-S4":"<path class=\"fl\" d=\"M5.4 20.6L1.59 18.4L1.59 13.4L5.4 15.6z\"/><path class=\"f\" d=\"M5.4 20.6L15.79 14.6L15.79 9.6L5.4 15.6z\"/><path class=\"ft\" d=\"M5.4 15.6L15.79 9.6L11.98 7.4L1.59 13.4z\"/><g transform=\"matrix(0.38 -0.22 0 0.13 6.09 16.4)\"><path d=\"M2 3H22M4 3V12M8 3V12M12 3V12M16 3V12M20 3V12\"/></g><path class=\"f\" d=\"M5.75 14.6L8.69 12.9L6.61 11.7L3.67 13.4z\"/><path class=\"f\" d=\"M8.89 6.95H11.09L10.79 10.75H9.19z\"/><path d=\"M9.99 6.95V5.95\"/><path class=\"f\" d=\"M10.53 7.74H13.09L11.81 9.82z\"/><path d=\"M11.81 9.82V11.58M11.01 11.58H12.61\"/><path class=\"f\" d=\"M12.43 7.44H14.99L13.71 9.52z\"/><path d=\"M13.71 9.52V11.28M12.91 11.28H14.51\"/>",
      "bar-S5":"<path class=\"fl\" d=\"M4.8 20.4L-0.05 17.6L-0.05 11L4.8 13.8z\"/><path class=\"f\" d=\"M4.8 20.4L13.11 15.6L13.11 9L4.8 13.8z\"/><path class=\"ft\" d=\"M4.8 13.8L13.11 9L8.26 6.2L-0.05 11z\"/><g transform=\"matrix(0.19 -0.11 0 0.21 6.73 13.41)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"f\" d=\"M17.06 9L19.31 10.3L19.31 12.9L17.06 14.2L14.81 12.9L14.81 10.3z\"/><path class=\"ft\" d=\"M17.06 9L19.31 10.3L17.06 11.6L14.81 10.3z\"/><path class=\"fl\" d=\"M14.81 10.3L17.06 11.6L17.06 14.2L14.81 12.9z\"/><path d=\"M14.81 10.3L17.06 11.6L19.31 10.3M17.06 11.6L17.06 14.2\"/><path d=\"M15.3 11.6L15.3 12.59L15.77 12.85\"/><path class=\"f\" d=\"M20.86 10.3L22.77 11.4L22.77 13.6L20.86 14.7L18.95 13.6L18.95 11.4z\"/><path class=\"ft\" d=\"M20.86 10.3L22.77 11.4L20.86 12.5L18.95 11.4z\"/><path class=\"fl\" d=\"M18.95 11.4L20.86 12.5L20.86 14.7L18.95 13.6z\"/><path d=\"M18.95 11.4L20.86 12.5L22.77 11.4M20.86 12.5L20.86 14.7\"/><path d=\"M19.37 12.5L19.37 13.34L19.76 13.56\"/>",
      "bar-S6":"<path class=\"fl\" d=\"M6.4 20.6L0.86 17.4L0.86 14.4L6.4 17.6z\"/><path class=\"f\" d=\"M6.4 20.6L14.19 16.1L14.19 13.1L6.4 17.6z\"/><path class=\"ft\" d=\"M6.4 17.6L14.19 13.1L8.65 9.9L0.86 14.4z\"/><g transform=\"matrix(0.17 -0.1 -0.14 -0.08 6.05 16.4)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M5 6H19M5 11H9M12 11H16M5 15H9M12 15H16M5 19H9M12 19H16\"/></g><path class=\"fl\" d=\"M8.48 13L7.79 12.6L7.79 8.2L8.48 8.6z\"/><path class=\"f\" d=\"M8.48 13L11.08 11.5L11.08 7.1L8.48 8.6z\"/><path class=\"ft\" d=\"M8.48 8.6L11.08 7.1L10.38 6.7L7.79 8.2z\"/><g transform=\"matrix(0.09 -0.05 0 0.12 8.65 9.5)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M5 8H19M5 13H14\"/></g><path d=\"M7.37 5Q9.17 3.2 10.97 5M8.17 6Q9.17 4.8 10.17 6\"/><circle cx=\"9.17\" cy=\"7\" r=\"0.5\"/><path class=\"f\" d=\"M7.09 17.2L9.34 15.9L10.21 18.8L7.96 20.1z\"/>",
      "bar-S7":"<path class=\"fl\" d=\"M7.04 19.65L3.77 17.76L3.77 14.7L7.04 16.59z\"/><path class=\"f\" d=\"M7.04 19.65L14.06 15.6L14.06 12.54L7.04 16.59z\"/><path class=\"ft\" d=\"M7.04 16.59L14.06 12.54L10.79 10.65L3.77 14.7z\"/><g transform=\"matrix(0.26 -0.15 0 0.09 7.43 16.82)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M8 3V21\"/><path d=\"M15 3V21\"/></g><path d=\"M7.2 21.36L7.2 15.6\"/><path d=\"M17.33 15.51L17.33 9.75\"/><path d=\"M10.79 11.73L10.79 5.97\"/><path d=\"M0.65 17.58L0.65 11.82\"/><path class=\"f\" d=\"M0.65 12.18Q5.32 10.06 8.99 5.21Q12.66 9.03 17.33 10.11Q12.27 11.96 7.2 15.96Q3.93 12.99 0.65 12.18z\"/><path d=\"M8.99 5.21Q8.77 10.76 7.2 15.96\"/>",
      "bar-S8":"<circle class=\"f\" cx=\"7.27\" cy=\"13.9\" r=\"1.15\"/><path class=\"f\" d=\"M5.37 18.5V16.2Q5.37 15.1 7.27 15.1Q9.17 15.1 9.17 16.2V18.5z\"/><path d=\"M6.52 18.5V20.7 M8.02 18.5V20.7\"/><path class=\"f\" d=\"M9.67 12.9H11.07L10.87 15.3H9.87z\"/><circle class=\"f\" cx=\"11.6\" cy=\"11.4\" r=\"1.15\"/><path class=\"f\" d=\"M9.7 16V13.7Q9.7 12.6 11.6 12.6Q13.5 12.6 13.5 13.7V16z\"/><path d=\"M10.85 16V18.2 M12.35 16V18.2\"/><path d=\"M12.8 11.8H15.4\"/><ellipse class=\"f\" cx=\"14.1\" cy=\"11.4\" rx=\"1.3\" ry=\"0.4\"/><circle class=\"f\" cx=\"15.93\" cy=\"8.9\" r=\"1.15\"/><path class=\"f\" d=\"M14.03 13.5V11.2Q14.03 10.1 15.93 10.1Q17.83 10.1 17.83 11.2V13.5z\"/><path d=\"M15.18 13.5V15.7 M16.68 13.5V15.7\"/><path d=\"M15.23 10.3V13.5 M16.63 10.3V13.5\"/><path class=\"f\" d=\"M17.53 8.5H19.53V11.1H17.53z\"/><path d=\"M17.93 9.3H19.13M17.93 10.1H19.13\"/>",
      "bar-S9":"<path class=\"fl\" d=\"M6.4 20.8L6.09 20.62L6.09 9.22L6.4 9.4z\"/><path class=\"f\" d=\"M6.4 20.8L14.19 16.3L14.19 4.9L6.4 9.4z\"/><path class=\"ft\" d=\"M6.4 9.4L14.19 4.9L13.88 4.72L6.09 9.22z\"/><g transform=\"matrix(0.26 -0.15 0 0.4 7.18 9.86)\"><path d=\"M10.5 4.6V8L9.4 9.8V15H14.6V9.8L13.5 8V4.6z\"/><circle cx=\"12\" cy=\"18.6\" r=\"2.6\"/></g>",
      "bar-W1":"<path class=\"fl\" d=\"M6 20.8L5.71 20.63L5.71 11.03L6 11.2z\"/><path class=\"f\" d=\"M6 20.8L16.39 14.8L16.39 5.2L6 11.2z\"/><path class=\"ft\" d=\"M6 11.2L16.39 5.2L16.1 5.03L5.71 11.03z\"/><g transform=\"matrix(0.35 -0.2 0 0.34 7.04 11.37)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4 5h6v4h-6z\"/><path d=\"M13 4h6v4h-6z\"/><path d=\"M6 14h6v4h-6z\"/><path d=\"M15 13h6v4h-6z\"/></g>",
      "bar-W2":"<path class=\"fl\" d=\"M3.8 20.8L1.03 19.2L1.03 15.6L3.8 17.2z\"/><path class=\"f\" d=\"M3.8 20.8L9 17.8L9 14.2L3.8 17.2z\"/><path class=\"ft\" d=\"M3.8 17.2L9 14.2L6.22 12.6L1.03 15.6z\"/><g transform=\"matrix(0.18 -0.1 0 0.11 4.23 17.45)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path d=\"M5.01 21.5L10.21 18.5\"/><path d=\"M4.49 21.2L5.53 21.8\"/><path d=\"M9.69 18.2L10.73 18.8\"/><path class=\"fl\" d=\"M9.34 16.6L9.07 16.44L9.07 8.84L9.34 9z\"/><path class=\"f\" d=\"M9.34 16.6L13.67 14.1L13.67 6.5L9.34 9z\"/><path class=\"ft\" d=\"M9.34 9L13.67 6.5L13.4 6.34L9.07 8.84z\"/><g transform=\"matrix(0.14 -0.08 0 0.27 9.78 9.36)\"><path d=\"M3 4H21M3 9H21M3 14H21M3 19H13\"/></g><path class=\"f\" d=\"M15.55 13.1V14A1.6 0.75 0 0 0 18.75 14V13.1z\"/><ellipse class=\"f\" cx=\"17.15\" cy=\"13.1\" rx=\"1.6\" ry=\"0.75\"/><path class=\"f\" d=\"M15.55 12.15V13.05A1.6 0.75 0 0 0 18.75 13.05V12.15z\"/><ellipse class=\"f\" cx=\"17.15\" cy=\"12.15\" rx=\"1.6\" ry=\"0.75\"/><path class=\"f\" d=\"M15.55 11.2V12.1A1.6 0.75 0 0 0 18.75 12.1V11.2z\"/><ellipse class=\"f\" cx=\"17.15\" cy=\"11.2\" rx=\"1.6\" ry=\"0.75\"/><path class=\"f\" d=\"M15.55 10.25V11.15A1.6 0.75 0 0 0 18.75 11.15V10.25z\"/><ellipse class=\"f\" cx=\"17.15\" cy=\"10.25\" rx=\"1.6\" ry=\"0.75\"/>",
      "bar-W3":"<path class=\"fl\" d=\"M16.09 13L13.59 11.56L13.59 8.52L16.09 9.96z\"/><path class=\"f\" d=\"M16.09 13L19.13 11.24L19.13 8.2L16.09 9.96z\"/><path class=\"ft\" d=\"M16.09 9.96L19.13 8.2L16.64 6.76L13.59 8.52z\"/><g transform=\"matrix(0.1 -0.06 0 0.09 16.43 10.16)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M7.77 16.76L4.17 14.68L4.17 9.08L7.77 11.16z\"/><path class=\"f\" d=\"M7.77 16.76L14.42 12.92L14.42 7.32L7.77 11.16z\"/><path class=\"ft\" d=\"M7.77 11.16L14.42 7.32L10.82 5.24L4.17 9.08z\"/><path class=\"fl\" d=\"M4.72 18.2L1.67 16.44L1.67 12.76L4.72 14.52z\"/><path class=\"f\" d=\"M4.72 18.2L7.22 16.76L7.22 13.08L4.72 14.52z\"/><path class=\"ft\" d=\"M4.72 14.52L7.22 13.08L4.17 11.32L1.67 12.76z\"/><g transform=\"matrix(0.13 0.07 0 0.11 1.67 12.76)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 5.07 14.88)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 6.12 17.79)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 8.97 16.15)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 13.23 13.69)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.26 -0.15 0 0.17 8.19 11.88)\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/></g>",
      "bar-W4":"<circle class=\"f\" cx=\"5.12\" cy=\"7.9\" r=\"1.15\"/><path class=\"f\" d=\"M3.22 12.5V10.2Q3.22 9.1 5.12 9.1Q7.02 9.1 7.02 10.2V12.5z\"/><path d=\"M4.37 12.5V14.7 M5.87 12.5V14.7\"/><path class=\"fl\" d=\"M4.6 20.4L0.62 18.1L0.62 12.9L4.6 15.2z\"/><path class=\"f\" d=\"M4.6 20.4L13.26 15.4L13.26 10.2L4.6 15.2z\"/><path class=\"ft\" d=\"M4.6 15.2L13.26 10.2L9.28 7.9L0.62 12.9z\"/><g transform=\"matrix(0.32 -0.19 0 0.18 5.03 15.45)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M8 3V21\"/><path d=\"M15 3V21\"/></g><path class=\"f\" d=\"M7.13 7.84H9.69L8.41 9.92z\"/><path d=\"M8.41 9.92V11.68M7.61 11.68H9.21\"/><path class=\"fl\" d=\"M10.14 10.8L8.76 10L8.76 8.8L10.14 9.6z\"/><path class=\"f\" d=\"M10.14 10.8L11.7 9.9L11.7 8.7L10.14 9.6z\"/><path class=\"ft\" d=\"M10.14 9.6L11.7 8.7L10.32 7.9L8.76 8.8z\"/><circle class=\"f\" cx=\"9.62\" cy=\"16.16\" r=\"1.03\"/><path class=\"f\" d=\"M7.91 20.3V18.23Q7.91 17.24 9.62 17.24Q11.33 17.24 11.33 18.23V20.3z\"/><path d=\"M8.95 20.3V22.28 M10.3 20.3V22.28\"/><circle class=\"f\" cx=\"12.74\" cy=\"14.36\" r=\"1.03\"/><path class=\"f\" d=\"M11.03 18.5V16.43Q11.03 15.44 12.74 15.44Q14.45 15.44 14.45 16.43V18.5z\"/><path d=\"M12.07 18.5V20.48 M13.42 18.5V20.48\"/>",
      "bar-W5":"<path class=\"fl\" d=\"M3 20.8L-0.98 18.5L-0.98 13.5L3 15.8z\"/><path class=\"f\" d=\"M3 20.8L8.2 17.8L8.2 12.8L3 15.8z\"/><path class=\"ft\" d=\"M3 15.8L8.2 12.8L4.21 10.5L-0.98 13.5z\"/><g transform=\"matrix(0.16 -0.09 0 0.14 3.69 16.2)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M9.24 16.6L8.94 16.43L8.94 7.43L9.24 7.6z\"/><path class=\"f\" d=\"M9.24 16.6L14.78 13.4L14.78 4.4L9.24 7.6z\"/><path class=\"ft\" d=\"M9.24 7.6L14.78 4.4L14.48 4.23L8.94 7.43z\"/><g transform=\"matrix(0.18 -0.11 0 0.32 9.79 8)\"><path d=\"M5 20V14M10 20V8M15 20V11\"/><path d=\"M3 4H21\"/></g>",
      "prod-B1":"<circle cx=\"12\" cy=\"12\" r=\"9.6\" stroke-dasharray=\"2 2\"/><path d=\"M12 12L12 3.2\"/><path d=\"M12 12L20.4 9.2\"/><path d=\"M12 12L17.2 19\"/><path d=\"M12 12L6.8 19\"/><path d=\"M12 12L3.6 9.2\"/><circle class=\"f\" cx=\"12\" cy=\"3.4\" r=\"2.5\"/><g transform=\"translate(12 3.4) scale(0.18) translate(-12 -12)\"><path d=\"M13 2L4 13.5H11L10 22L20 10H13z\"/></g><circle class=\"f\" cx=\"20.2\" cy=\"9.4\" r=\"2.5\"/><g class=\"f\" transform=\"translate(20.2 9.4) scale(0.17) translate(-12 -12)\"><path d=\"M12 2.8L14.8 8.7L21.2 9.5L16.5 13.9L17.8 20.2L12 17L6.2 20.2L7.5 13.9L2.8 9.5L9.2 8.7z\"/></g><circle class=\"f\" cx=\"17.0\" cy=\"19.0\" r=\"2.5\"/><g transform=\"translate(17 19) scale(0.17) translate(-12 -12)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><circle class=\"f\" cx=\"7.0\" cy=\"19.0\" r=\"2.5\"/><path class=\"f\" d=\"M5.83 19.72Q6.46 19.18 7 17.83Q7.54 19.18 8.17 19.72Q7 19.27 5.83 19.72z\"/><circle class=\"f\" cx=\"3.8\" cy=\"9.4\" r=\"2.5\"/><path class=\"f\" d=\"M2.92 7.84H4.68L3.8 9.27z\"/><path d=\"M3.8 9.27V10.48M3.25 10.48H4.35\"/><path class=\"f\" d=\"M12 9L14.6 10.5L14.6 13.5L12 15L9.4 13.5L9.4 10.5z\"/><path class=\"ft\" d=\"M12 9L14.6 10.5L12 12L9.4 10.5z\"/><path class=\"fl\" d=\"M9.4 10.5L12 12L12 15L9.4 13.5z\"/><path d=\"M9.4 10.5L12 12L14.6 10.5M12 12L12 15\"/>",
      "prod-B2":"<path class=\"fl\" d=\"M-1.05 17.4L-1.4 17.2L-1.4 10.8L-1.05 11z\"/><path class=\"f\" d=\"M-1.05 17.4L5.88 13.4L5.88 7L-1.05 11z\"/><path class=\"ft\" d=\"M-1.05 11L5.88 7L5.53 6.8L-1.4 10.8z\"/><g transform=\"matrix(0.25 -0.15 0 0.23 -0.62 11.25)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M2 9H22M2 15H22M9 3V21M16 3V21\"/><path d=\"M4 12H7M11 12H14\"/></g><path class=\"fl\" d=\"M3.8 20.8L-1.4 17.8L-1.4 17.2L3.8 20.2z\"/><path class=\"f\" d=\"M3.8 20.8L10.73 16.8L10.73 16.2L3.8 20.2z\"/><path class=\"ft\" d=\"M3.8 20.2L10.73 16.2L5.53 13.2L-1.4 17.2z\"/><g transform=\"matrix(0.25 -0.14 -0.18 -0.1 3.89 19.65)\"><path d=\"M2 3H22M2 8H22M2 13H22M2 18H22M6 3V21M11 3V21M16 3V21\"/></g><path class=\"f\" d=\"M12.22 15.2V16.1A1.8 0.85 0 0 0 15.82 16.1V15.2z\"/><ellipse class=\"f\" cx=\"14.02\" cy=\"15.2\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M12.22 14.25V15.15A1.8 0.85 0 0 0 15.82 15.15V14.25z\"/><ellipse class=\"f\" cx=\"14.02\" cy=\"14.25\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M12.22 13.3V14.2A1.8 0.85 0 0 0 15.82 14.2V13.3z\"/><ellipse class=\"f\" cx=\"14.02\" cy=\"13.3\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M12.22 12.35V13.25A1.8 0.85 0 0 0 15.82 13.25V12.35z\"/><ellipse class=\"f\" cx=\"14.02\" cy=\"12.35\" rx=\"1.8\" ry=\"0.85\"/>",
      "prod-B3":"<path class=\"fl\" d=\"M7.51 17.28L3.91 15.2L3.91 14.48L7.51 16.56z\"/><path class=\"f\" d=\"M7.51 17.28L18.73 10.8L18.73 10.08L7.51 16.56z\"/><path class=\"ft\" d=\"M7.51 16.56L18.73 10.08L15.13 8L3.91 14.48z\"/><path class=\"fl\" d=\"M4.32 18.8L1.27 17.04L1.27 13.84L4.32 15.6z\"/><path class=\"f\" d=\"M4.32 18.8L6.82 17.36L6.82 14.16L4.32 15.6z\"/><path class=\"ft\" d=\"M4.32 15.6L6.82 14.16L3.77 12.4L1.27 13.84z\"/><g transform=\"matrix(0.13 0.07 0 0.08 1.27 13.92)\"><path d=\"M3 3H21V12H3z\"/></g><path class=\"fl\" d=\"M7.65 16.16L4.74 14.48L4.74 11.76L7.65 13.44z\"/><path class=\"f\" d=\"M7.65 16.16L11.53 13.92L11.53 11.2L7.65 13.44z\"/><path class=\"ft\" d=\"M7.65 13.44L11.53 11.2L8.62 9.52L4.74 11.76z\"/><g transform=\"matrix(0.13 -0.08 0 0.08 7.99 13.64)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M11.81 13.76L8.9 12.08L8.9 9.36L11.81 11.04z\"/><path class=\"f\" d=\"M11.81 13.76L14.85 12L14.85 9.28L11.81 11.04z\"/><path class=\"ft\" d=\"M11.81 11.04L14.85 9.28L11.94 7.6L8.9 9.36z\"/><g transform=\"matrix(0.08 -0.04 0 0.09 12.41 10.99)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"f\" d=\"M14.01 9.48V6.28A1.4 0.8 0 0 1 16.81 6.28V9.48A1.4 0.8 0 0 1 14.01 9.48z\"/><ellipse class=\"f\" cx=\"15.41\" cy=\"6.28\" rx=\"1.4\" ry=\"0.8\"/><g transform=\"matrix(0.87 -0.5 0 1 8.48 16.8)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.27 12.88)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 5.57 18.48)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><path d=\"M12.91 5.88V8.88M11.81 7.68L12.91 8.88L14.01 7.68\"/>",
      "prod-B4":"<path class=\"fl\" d=\"M4.6 20.8L4.31 20.63L4.31 11.63L4.6 11.8z\"/><path class=\"f\" d=\"M4.6 20.8L14.13 15.3L14.13 6.3L4.6 11.8z\"/><path class=\"ft\" d=\"M4.6 11.8L14.13 6.3L13.83 6.13L4.31 11.63z\"/><g transform=\"matrix(0.32 -0.18 0 0.32 5.55 11.97)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M5 5H13V11H5zM15 7H20V16H15zM5 14H12V19H5z\"/></g><path class=\"fl\" d=\"M5.64 21L5.21 20.75L5.21 19.85L5.64 20.1z\"/><path class=\"f\" d=\"M5.64 21L14.47 15.9L14.47 15L5.64 20.1z\"/><path class=\"ft\" d=\"M5.64 20.1L14.47 15L14.04 14.75L5.21 19.85z\"/><path d=\"M15.69 6.4L13.29 14.4M15.69 6.4L18.09 14.4M14.49 11L16.89 11\"/><circle class=\"f\" cx=\"15.69\" cy=\"6\" r=\"0.7\"/>",
      "prod-B5":"<circle class=\"f\" cx=\"6\" cy=\"13.17\" r=\"1.21\"/><path class=\"f\" d=\"M4 18V15.59Q4 14.43 6 14.43Q8 14.43 8 15.59V18z\"/><path d=\"M5.21 18V20.31 M6.79 18V20.31\"/><path class=\"f\" d=\"M4.42 12.75Q6 10.65 7.58 12.75z\"/><path d=\"M5.26 14.64V18 M6.74 14.64V18\"/><circle class=\"f\" cx=\"12\" cy=\"13.17\" r=\"1.21\"/><path class=\"f\" d=\"M10.01 18V15.59Q10.01 14.43 12 14.43Q13.99 14.43 13.99 15.59V18z\"/><path d=\"M11.21 18V20.31 M12.79 18V20.31\"/><path class=\"f\" d=\"M10.43 12.75Q12 10.65 13.57 12.75z\"/><path d=\"M11.27 14.64V18 M12.73 14.64V18\"/><circle class=\"f\" cx=\"18\" cy=\"13.17\" r=\"1.21\"/><path class=\"f\" d=\"M16 18V15.59Q16 14.43 18 14.43Q20 14.43 20 15.59V18z\"/><path d=\"M17.21 18V20.31 M18.79 18V20.31\"/><path class=\"f\" d=\"M16.43 12.75Q18 10.65 19.57 12.75z\"/><path d=\"M17.27 14.64V18 M18.73 14.64V18\"/><path d=\"M3 20.4H21\"/><g class=\"f\" transform=\"translate(12 6) scale(0.46) translate(-12 -12)\"><path d=\"M12 2.5L20 5.6V12.4C20 17 16.6 20.2 12 21.5C7.4 20.2 4 17 4 12.4V5.6z\"/></g><g transform=\"translate(12 6.2) scale(0.18) translate(-12 -12)\"><path d=\"M4.5 12.5L9.5 17.5L19.5 6.5\"/></g>",
      "prod-B6":"<path d=\"M9.5 12.4L9.5 6.4\"/><path d=\"M-0.02 17.9L-0.02 11.9\"/><path d=\"M-0.02 11.9L9.5 6.4\"/><path d=\"M9.5 6.4L12.62 8.2\"/><path d=\"M-0.02 11.9L3.09 13.7\"/><path d=\"M3.09 19.7L3.09 13.7\"/><path d=\"M12.62 14.2L12.62 8.2\"/><path d=\"M3.09 13.7L12.62 8.2\"/><path d=\"M3.09 19.7L12.62 8.2\"/><path d=\"M3.09 13.7L12.62 14.2\"/><g transform=\"translate(0 0) scale(0) translate(-12 -12)\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M4.9 19.1L7 17M17 7L19.1 4.9\"/></g><g transform=\"translate(0 0) scale(0) translate(-12 -12)\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M4.9 19.1L7 17M17 7L19.1 4.9\"/></g><circle class=\"f\" cx=\"11.75\" cy=\"12.95\" r=\"1.44\"/><path class=\"f\" d=\"M9.38 18.7V15.82Q9.38 14.45 11.75 14.45Q14.13 14.45 14.13 15.82V18.7z\"/><path d=\"M10.82 18.7V21.45 M12.69 18.7V21.45\"/><path class=\"f\" d=\"M9.88 12.45Q11.75 9.95 13.63 12.45z\"/><path d=\"M10.88 14.7V18.7 M12.63 14.7V18.7\"/><path d=\"M10.13 12.82Q11.75 10.07 13.38 12.82M13.38 12.82L12.38 13.95\"/><g transform=\"translate(15.97 8.3) scale(0.5) translate(-12 -12)\"><path d=\"M4.5 12.5L9.5 17.5L19.5 6.5\"/></g>",
      "prod-S1":"<path class=\"fl\" d=\"M5.94 20.65L5.51 20.4L5.51 8L5.94 8.25z\"/><path class=\"f\" d=\"M5.94 20.65L14.25 15.85L14.25 3.45L5.94 8.25z\"/><path class=\"ft\" d=\"M5.94 8.25L14.25 3.45L13.82 3.2L5.51 8z\"/><path class=\"fl\" d=\"M7.03 19.58L6.75 19.42L6.75 9L7.03 9.16z\"/><path class=\"f\" d=\"M7.03 19.58L13.68 15.74L13.68 5.32L7.03 9.16z\"/><path class=\"ft\" d=\"M7.03 9.16L13.68 5.32L13.41 5.16L6.75 9z\"/><g transform=\"matrix(0.22 -0.13 0 0.36 7.7 9.61)\"><path d=\"M3 3V21\"/><path d=\"M5 5H11V8H5zM8 10H16V13H8zM12 15H19V18H12z\"/><path d=\"M21 3V9M21 3L18.2 4.5L21 6\"/></g><path class=\"fl\" d=\"M9.28 7.72L8.85 7.47L8.85 5.97L9.28 6.22z\"/><path class=\"f\" d=\"M9.28 7.72L11.78 6.28L11.78 4.78L9.28 6.22z\"/><path class=\"ft\" d=\"M9.28 6.22L11.78 4.78L11.34 4.53L8.85 5.97z\"/>",
      "prod-S2":"<path class=\"fl\" d=\"M6.4 20.2L-1.57 15.6L-1.57 14L6.4 18.6z\"/><path class=\"f\" d=\"M6.4 20.2L12.98 16.4L12.98 14.8L6.4 18.6z\"/><path class=\"ft\" d=\"M6.4 18.6L12.98 14.8L5.01 10.2L-1.57 14z\"/><g transform=\"matrix(0.23 -0.13 -0.29 -0.17 6.4 18)\"><path d=\"M2 2H22V8H2z\"/><path d=\"M3.5 11H7M10.5 11H14M17.5 11H21M3.5 15H7M10.5 15H14M17.5 15H21M3.5 19H7M10.5 19H14M17.5 19H21\"/></g><path class=\"f\" d=\"M15.76 14.2V15.1A1.7 0.8 0 0 0 19.16 15.1V14.2z\"/><ellipse class=\"f\" cx=\"17.46\" cy=\"14.2\" rx=\"1.7\" ry=\"0.8\"/><path class=\"f\" d=\"M15.76 13.25V14.15A1.7 0.8 0 0 0 19.16 14.15V13.25z\"/><ellipse class=\"f\" cx=\"17.46\" cy=\"13.25\" rx=\"1.7\" ry=\"0.8\"/><path class=\"f\" d=\"M15.76 12.3V13.2A1.7 0.8 0 0 0 19.16 13.2V12.3z\"/><ellipse class=\"f\" cx=\"17.46\" cy=\"12.3\" rx=\"1.7\" ry=\"0.8\"/><path class=\"f\" d=\"M15.76 11.35V12.25A1.7 0.8 0 0 0 19.16 12.25V11.35z\"/><ellipse class=\"f\" cx=\"17.46\" cy=\"11.35\" rx=\"1.7\" ry=\"0.8\"/>",
      "prod-S3":"<path class=\"fl\" d=\"M4.2 20.8L3.91 20.63L3.91 11.23L4.2 11.4z\"/><path class=\"f\" d=\"M4.2 20.8L12.86 15.8L12.86 6.4L4.2 11.4z\"/><path class=\"ft\" d=\"M4.2 11.4L12.86 6.4L12.57 6.23L3.91 11.23z\"/><g transform=\"matrix(0.29 -0.17 0 0.33 5.07 11.65)\"><path d=\"M2 3L20 2L22 20L4 22z\"/><path d=\"M5 6H11V10H5zM13 6H19V11H13z\"/><path d=\"M6 15Q9 12 11 15T16 15\"/></g><path class=\"f\" d=\"M11.3 10.3L17.36 6.8L17.36 9.8L11.3 13.3z\"/><g transform=\"matrix(-0.87 -0.5 0 1 11.3 11.8)\"><ellipse class=\"f\" cx=\"0\" cy=\"0\" rx=\"1.42\" ry=\"1.5\"/><ellipse cx=\"0\" cy=\"0\" rx=\"0.68\" ry=\"0.75\"/></g><path class=\"f\" d=\"M13.55 12.2L19.62 8.7L19.62 11.7L13.55 15.2z\"/><g transform=\"matrix(-0.87 -0.5 0 1 13.55 13.7)\"><ellipse class=\"f\" cx=\"0\" cy=\"0\" rx=\"1.42\" ry=\"1.5\"/><ellipse cx=\"0\" cy=\"0\" rx=\"0.68\" ry=\"0.75\"/></g>",
      "prod-S4":"<path class=\"fl\" d=\"M4 20.8L3.71 20.63L3.71 14.23L4 14.4z\"/><path class=\"f\" d=\"M4 20.8L13.01 15.6L13.01 9.2L4 14.4z\"/><path class=\"ft\" d=\"M4 14.4L13.01 9.2L12.71 9.03L3.71 14.23z\"/><g transform=\"matrix(0.3 -0.17 0 0.22 4.9 14.39)\"><path d=\"M2 12H22\"/><path d=\"M2 12H8V8H2zM8 12H16V4H8zM16 12H22V8H16z\"/><path d=\"M5 10V8.6M4 9.4L5 8.4L6 9.4M12 10L13 7L14 10L10.8 8.2H15.2z\"/><path d=\"M19 8.6V10.6M18 9.8L19 10.8L20 9.8\"/></g><g transform=\"translate(20 15.4) scale(0.62) translate(-12 -12)\"><circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 8.4V13L15 14.8M5 4L8 6.4M19 4L16 6.4\"/></g>",
      "prod-S5":"<path d=\"M12 12L4.4 5.6M12 12L19.6 5.6M12 12L4.4 19M12 12L19.6 19\"/><circle class=\"f\" cx=\"4.4\" cy=\"3.93\" r=\"0.67\"/><path class=\"f\" d=\"M3.3 6.6V5.27Q3.3 4.63 4.4 4.63Q5.5 4.63 5.5 5.27V6.6z\"/><path d=\"M3.97 6.6V7.88 M4.83 6.6V7.88\"/><path class=\"f\" d=\"M3.53 3.7Q4.4 2.54 5.27 3.7z\"/><circle class=\"f\" cx=\"19.6\" cy=\"3.93\" r=\"0.67\"/><path class=\"f\" d=\"M18.5 6.6V5.27Q18.5 4.63 19.6 4.63Q20.7 4.63 20.7 5.27V6.6z\"/><path d=\"M19.17 6.6V7.88 M20.04 6.6V7.88\"/><path class=\"f\" d=\"M18.73 3.7Q19.6 2.54 20.47 3.7z\"/><circle class=\"f\" cx=\"4.4\" cy=\"17.33\" r=\"0.67\"/><path class=\"f\" d=\"M3.3 20V18.67Q3.3 18.03 4.4 18.03Q5.5 18.03 5.5 18.67V20z\"/><path d=\"M3.97 20V21.28 M4.83 20V21.28\"/><path class=\"f\" d=\"M3.53 17.1Q4.4 15.94 5.27 17.1z\"/><circle class=\"f\" cx=\"19.6\" cy=\"17.33\" r=\"0.67\"/><path class=\"f\" d=\"M18.5 20V18.67Q18.5 18.03 19.6 18.03Q20.7 18.03 20.7 18.67V20z\"/><path d=\"M19.17 20V21.28 M20.04 20V21.28\"/><path class=\"f\" d=\"M18.73 17.1Q19.6 15.94 20.47 17.1z\"/><circle class=\"f\" cx=\"12\" cy=\"10.57\" r=\"1.21\"/><path class=\"f\" d=\"M10.01 15.4V12.98Q10.01 11.83 12 11.83Q13.99 11.83 13.99 12.98V15.4z\"/><path d=\"M11.21 15.4V17.71 M12.79 15.4V17.71\"/><path d=\"M11.27 12.04V15.4 M12.73 12.04V15.4\"/><path d=\"M10.63 10.46Q12 8.15 13.37 10.46M13.37 10.46L12.53 11.41\"/>",
      "prod-S6":"<path class=\"fl\" d=\"M13.59 14.46L10.62 12.75L10.62 9.16L13.59 10.87z\"/><path class=\"f\" d=\"M13.59 14.46L17.37 12.28L17.37 8.69L13.59 10.87z\"/><path class=\"ft\" d=\"M13.59 10.87L17.37 8.69L14.4 6.97L10.62 9.16z\"/><g transform=\"matrix(0.12 -0.07 0 0.12 14 11.03)\"><path d=\"M2 3H22V21H2z\"/><g transform=\"translate(12 12) scale(0.6) translate(-12 -12)\"><path d=\"M13 2L4 13.5H11L10 22L20 10H13z\"/></g></g><path class=\"fl\" d=\"M6.7 17.43L3.19 15.4L3.19 9.94L6.7 11.97z\"/><path class=\"f\" d=\"M6.7 17.43L12.38 14.15L12.38 8.69L6.7 11.97z\"/><path class=\"ft\" d=\"M6.7 11.97L12.38 8.69L8.86 6.66L3.19 9.94z\"/><path class=\"fl\" d=\"M3.73 18.83L0.76 17.11L0.76 13.53L3.73 15.24z\"/><path class=\"f\" d=\"M3.73 18.83L6.16 17.43L6.16 13.84L3.73 15.24z\"/><path class=\"ft\" d=\"M3.73 15.24L6.16 13.84L3.19 12.12L0.76 13.53z\"/><g transform=\"matrix(0.12 0.07 0 0.1 0.76 13.53)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 4.07 15.59)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 5.09 18.43)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.72 16.91)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 11.35 14.82)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g>",
      "prod-S7":"<path class=\"fl\" d=\"M4.4 20.8L4.11 20.63L4.11 10.03L4.4 10.2z\"/><path class=\"f\" d=\"M4.4 20.8L11.85 16.5L11.85 5.9L4.4 10.2z\"/><path class=\"ft\" d=\"M4.4 10.2L11.85 5.9L11.55 5.73L4.11 10.03z\"/><g transform=\"matrix(0.25 -0.14 0 0.37 5.14 10.62)\"><path d=\"M3 4H21M3 9H21M3 14H21M3 19H13\"/><circle cx=\"16\" cy=\"18\" r=\"3.2\"/></g><path class=\"f\" d=\"M13.58 15.5Q13.58 11.1 16.18 11.1Q18.78 11.1 18.78 15.5z\"/><path d=\"M12.78 15.5H19.58\"/>",
      "prod-S8":"<path d=\"M4 20.4L4 17.4\"/><path d=\"M6.6 18.9L6.6 15.9\"/><path d=\"M9.2 17.4L9.2 14.4\"/><path d=\"M11.79 15.9L11.79 12.9\"/><path d=\"M14.39 14.4L14.39 11.4\"/><path d=\"M4 17.4L14.39 11.4\"/><path d=\"M4 18.9L14.39 12.9\"/><circle class=\"f\" cx=\"11.1\" cy=\"12.75\" r=\"1.44\"/><path class=\"f\" d=\"M8.73 18.5V15.62Q8.73 14.25 11.1 14.25Q13.48 14.25 13.48 15.62V18.5z\"/><path d=\"M10.16 18.5V21.25 M12.04 18.5V21.25\"/><path class=\"f\" d=\"M9.23 12.25Q11.1 9.75 12.98 12.25z\"/><path d=\"M10.23 14.5V18.5 M11.98 14.5V18.5\"/><path d=\"M9.48 12.62Q11.1 9.88 12.73 12.62M12.73 12.62L11.73 13.75\"/><path class=\"f\" d=\"M13.7 14.1H16.1V18.1H13.7z\"/><path d=\"M14.3 15.3H15.5M14.3 16.3H15.5\"/>",
      "prod-S9":"<path class=\"fl\" d=\"M4 20.8L3.71 20.63L3.71 9.63L4 9.8z\"/><path class=\"f\" d=\"M4 20.8L11.79 16.3L11.79 5.3L4 9.8z\"/><path class=\"ft\" d=\"M4 9.8L11.79 5.3L11.5 5.13L3.71 9.63z\"/><g transform=\"matrix(0.26 -0.15 0 0.39 4.78 10.23)\"><path d=\"M5 20V14M10 20V8M15 20V11\"/><path d=\"M3 4H21\"/><circle cx=\"17.5\" cy=\"17\" r=\"3.2\"/><path d=\"M16.2 17.2L17.2 18.3L19 16\"/></g><path class=\"f\" d=\"M13.61 15V15.9A1.8 0.85 0 0 0 17.21 15.9V15z\"/><ellipse class=\"f\" cx=\"15.41\" cy=\"15\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M13.61 14.05V14.95A1.8 0.85 0 0 0 17.21 14.95V14.05z\"/><ellipse class=\"f\" cx=\"15.41\" cy=\"14.05\" rx=\"1.8\" ry=\"0.85\"/><path class=\"f\" d=\"M13.61 13.1V14A1.8 0.85 0 0 0 17.21 14V13.1z\"/><ellipse class=\"f\" cx=\"15.41\" cy=\"13.1\" rx=\"1.8\" ry=\"0.85\"/>",
      "prod-W1":"<path class=\"fl\" d=\"M4.6 20.8L4.31 20.63L4.31 9.63L4.6 9.8z\"/><path class=\"f\" d=\"M4.6 20.8L12.22 16.4L12.22 5.4L4.6 9.8z\"/><path class=\"ft\" d=\"M4.6 9.8L12.22 5.4L11.93 5.23L4.31 9.63z\"/><g transform=\"matrix(0.25 -0.15 0 0.39 5.36 10.24)\"><path d=\"M3 4H21M3 9H21M3 14H21\"/></g><path class=\"f\" d=\"M13.58 15.3V16.2A2.4 1.1 0 0 0 18.38 16.2V15.3z\"/><ellipse class=\"f\" cx=\"15.98\" cy=\"15.3\" rx=\"2.4\" ry=\"1.1\"/><g transform=\"translate(15.98 13.7)\"><path d=\"M0 -1.6V1.6M-1 -0.8H1.6C2 -0.8 2 0.4 1.6 0.4H-0.4C-0.8 0.4 -0.8 1.6 -0.4 1.6H1.8\"/></g>",
      "prod-W2":"<path class=\"fl\" d=\"M2.6 20.8L2.33 20.65L2.33 12.91L2.6 13.06z\"/><path class=\"f\" d=\"M2.6 20.8L10.79 16.07L10.79 8.33L2.6 13.06z\"/><path class=\"ft\" d=\"M2.6 13.06L10.79 8.33L10.52 8.18L2.33 12.91z\"/><g transform=\"matrix(0.27 -0.16 0 0.27 3.42 13.21)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4 6H10V12H4zM13 8H20V16H13z\"/></g><path class=\"fl\" d=\"M11.39 15.21L11.12 15.06L11.12 5.94L11.39 6.09z\"/><path class=\"f\" d=\"M11.39 15.21L17.64 11.6L17.64 2.48L11.39 6.09z\"/><path class=\"ft\" d=\"M11.39 6.09L17.64 2.48L17.38 2.33L11.12 5.94z\"/><g transform=\"matrix(0.21 -0.12 0 0.32 12.01 6.46)\"><path d=\"M2 8H22\"/><path d=\"M4 12H7M9 12H12M14 12H17M19 12H22M4 16H7M9 16H12\"/></g>",
      "prod-W3":"<circle class=\"f\" cx=\"6.2\" cy=\"12.31\" r=\"1.32\"/><path class=\"f\" d=\"M4.02 17.6V14.96Q4.02 13.69 6.2 13.69Q8.38 13.69 8.38 14.96V17.6z\"/><path d=\"M5.34 17.6V20.13 M7.06 17.6V20.13\"/><path class=\"f\" d=\"M4.48 11.85Q6.2 9.55 7.92 11.85z\"/><circle class=\"f\" cx=\"13.6\" cy=\"12.31\" r=\"1.32\"/><path class=\"f\" d=\"M11.41 17.6V14.96Q11.41 13.69 13.6 13.69Q15.79 13.69 15.79 14.96V17.6z\"/><path d=\"M12.74 17.6V20.13 M14.46 17.6V20.13\"/><path class=\"f\" d=\"M11.88 11.85Q13.6 9.55 15.32 11.85z\"/><path d=\"M12.79 13.92V17.6 M14.4 13.92V17.6\"/><path d=\"M2.5 20H17.5\"/><path class=\"f\" d=\"M17.5 3.4H22.5L22.5 9.6L20 12.4L17.5 9.6z\"/><circle cx=\"20\" cy=\"5.4\" r=\"0.7\"/>",
      "prod-W4":"<path d=\"M7.92 12.2L7.92 5.8\"/><path d=\"M-0.57 17.1L-0.57 10.7\"/><path d=\"M-0.57 10.7L7.92 5.8\"/><path d=\"M7.92 5.8L11.21 7.7\"/><path d=\"M-0.57 10.7L2.72 12.6\"/><path d=\"M2.72 19L2.72 12.6\"/><path d=\"M11.21 14.1L11.21 7.7\"/><path d=\"M2.72 12.6L11.21 7.7\"/><path d=\"M2.72 19L11.21 7.7\"/><path d=\"M2.72 12.6L11.21 14.1\"/><circle class=\"f\" cx=\"16.31\" cy=\"8.98\" r=\"1.38\"/><path class=\"f\" d=\"M14.03 14.5V11.74Q14.03 10.42 16.31 10.42Q18.59 10.42 18.59 11.74V14.5z\"/><path d=\"M15.41 14.5V17.14 M17.21 14.5V17.14\"/><path class=\"f\" d=\"M14.51 8.5Q16.31 6.1 18.11 8.5z\"/><path d=\"M15.47 10.66V14.5 M17.15 10.66V14.5\"/><path d=\"M14.75 8.86Q16.31 6.22 17.87 8.86M17.87 8.86L16.91 9.94\"/>",
      "prod-W5":"<path d=\"M4.87 15.94L4.87 11.44\"/><path d=\"M-0.27 18.91L-0.27 14.41\"/><path d=\"M-0.27 14.41L4.87 11.44\"/><path d=\"M4.87 11.44L7.68 13.06\"/><path d=\"M-0.27 14.41L2.53 16.03\"/><path d=\"M2.53 20.53L2.53 16.03\"/><path d=\"M7.68 17.56L7.68 13.06\"/><path d=\"M2.53 16.03L7.68 13.06\"/><path class=\"fl\" d=\"M9.08 16.93L6.59 15.49L6.59 13.15L9.08 14.59z\"/><path class=\"f\" d=\"M9.08 16.93L11.57 15.49L11.57 13.15L9.08 14.59z\"/><path class=\"ft\" d=\"M9.08 14.59L11.57 13.15L9.08 11.71L6.59 13.15z\"/><path class=\"fl\" d=\"M9.08 14.59L6.59 13.15L6.59 10.81L9.08 12.25z\"/><path class=\"f\" d=\"M9.08 14.59L11.57 13.15L11.57 10.81L9.08 12.25z\"/><path class=\"ft\" d=\"M9.08 12.25L11.57 10.81L9.08 9.37L6.59 10.81z\"/><path class=\"fl\" d=\"M12.66 14.86L12.4 14.71L12.4 6.25L12.66 6.4z\"/><path class=\"f\" d=\"M12.66 14.86L18.12 11.71L18.12 3.25L12.66 6.4z\"/><path class=\"ft\" d=\"M12.66 6.4L18.12 3.25L17.86 3.1L12.4 6.25z\"/><g transform=\"matrix(0.18 -0.11 0 0.3 13.21 6.76)\"><path d=\"M5 20V14M10 20V8M15 20V11\"/><path d=\"M3 4H21\"/></g>",
      "log-B1":"<path class=\"fl\" d=\"M7.51 17.28L3.91 15.2L3.91 14.48L7.51 16.56z\"/><path class=\"f\" d=\"M7.51 17.28L18.73 10.8L18.73 10.08L7.51 16.56z\"/><path class=\"ft\" d=\"M7.51 16.56L18.73 10.08L15.13 8L3.91 14.48z\"/><path class=\"fl\" d=\"M4.32 18.8L1.27 17.04L1.27 13.84L4.32 15.6z\"/><path class=\"f\" d=\"M4.32 18.8L6.82 17.36L6.82 14.16L4.32 15.6z\"/><path class=\"ft\" d=\"M4.32 15.6L6.82 14.16L3.77 12.4L1.27 13.84z\"/><g transform=\"matrix(0.13 0.07 0 0.08 1.27 13.92)\"><path d=\"M3 3H21V12H3z\"/></g><path class=\"fl\" d=\"M7.65 16.16L4.74 14.48L4.74 11.76L7.65 13.44z\"/><path class=\"f\" d=\"M7.65 16.16L11.53 13.92L11.53 11.2L7.65 13.44z\"/><path class=\"ft\" d=\"M7.65 13.44L11.53 11.2L8.62 9.52L4.74 11.76z\"/><g transform=\"matrix(0.13 -0.08 0 0.08 7.99 13.64)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M11.81 13.76L8.9 12.08L8.9 9.36L11.81 11.04z\"/><path class=\"f\" d=\"M11.81 13.76L14.85 12L14.85 9.28L11.81 11.04z\"/><path class=\"ft\" d=\"M11.81 11.04L14.85 9.28L11.94 7.6L8.9 9.36z\"/><g transform=\"matrix(0.08 -0.04 0 0.09 12.41 10.99)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"f\" d=\"M14.01 9.48V6.28A1.4 0.8 0 0 1 16.81 6.28V9.48A1.4 0.8 0 0 1 14.01 9.48z\"/><ellipse class=\"f\" cx=\"15.41\" cy=\"6.28\" rx=\"1.4\" ry=\"0.8\"/><g transform=\"matrix(0.87 -0.5 0 1 8.48 16.8)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.27 12.88)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 5.57 18.48)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><path d=\"M12.91 5.88V8.88M11.81 7.68L12.91 8.88L14.01 7.68\"/>",
      "log-B2":"<path class=\"fl\" d=\"M9.38 16.16L5.51 13.93L5.51 7.91L9.38 10.14z\"/><path class=\"f\" d=\"M9.38 16.16L16.53 12.03L16.53 6.01L9.38 10.14z\"/><path class=\"ft\" d=\"M9.38 10.14L16.53 6.01L12.66 3.78L5.51 7.91z\"/><path class=\"fl\" d=\"M6.1 17.71L2.83 15.82L2.83 11.86L6.1 13.75z\"/><path class=\"f\" d=\"M6.1 17.71L8.78 16.16L8.78 12.21L6.1 13.75z\"/><path class=\"ft\" d=\"M6.1 13.75L8.78 12.21L5.51 10.31L2.83 11.86z\"/><g transform=\"matrix(0.14 0.08 0 0.11 2.83 11.86)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.08 -0.04 0 0.09 6.47 14.14)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.61 17.27)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 10.67 15.5)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.24 12.86)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.27 -0.15 0 0.21 9.97 10.49)\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 6.5V12L15.5 14\"/><path d=\"M12 12L12 6.5\"/></g>",
      "log-B3":"<path class=\"fl\" d=\"M4.2 20.8L3.91 20.63L3.91 11.23L4.2 11.4z\"/><path class=\"f\" d=\"M4.2 20.8L13.73 15.3L13.73 5.9L4.2 11.4z\"/><path class=\"ft\" d=\"M4.2 11.4L13.73 5.9L13.43 5.73L3.91 11.23z\"/><g transform=\"matrix(0.32 -0.18 0 0.33 5.15 11.6)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 12H22M2 16H22\"/><path d=\"M5 14H9M17 14H20.5L19.2 13M20.5 14L19.2 15.2\"/><path d=\"M4 4H10V10H4zM13 4H20V10H13z\"/></g><path class=\"f\" d=\"M15.49 11.2L16.49 11.2L17.59 14.8L14.39 14.8z\"/><path d=\"M15.09 12.9H16.89\"/><path class=\"f\" d=\"M18.69 11.6L19.69 11.6L20.79 15.2L17.59 15.2z\"/><path d=\"M18.29 13.3H20.09\"/>",
      "log-B4":"<path class=\"fl\" d=\"M8.77 17.56L5.17 15.48L5.17 9.88L8.77 11.96z\"/><path class=\"f\" d=\"M8.77 17.56L15.42 13.72L15.42 8.12L8.77 11.96z\"/><path class=\"ft\" d=\"M8.77 11.96L15.42 8.12L11.82 6.04L5.17 9.88z\"/><path class=\"fl\" d=\"M5.72 19L2.67 17.24L2.67 13.56L5.72 15.32z\"/><path class=\"f\" d=\"M5.72 19L8.22 17.56L8.22 13.88L5.72 15.32z\"/><path class=\"ft\" d=\"M5.72 15.32L8.22 13.88L5.17 12.12L2.67 13.56z\"/><g transform=\"matrix(0.13 0.07 0 0.11 2.67 13.56)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 6.07 15.68)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.12 18.59)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 9.97 16.95)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 14.23 14.49)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.25 -0.15 0 0.17 9.33 12.6)\"><path d=\"M20 11A8 8 0 0 0 5.8 6.4M4 4V8.5H8.5\"/><path d=\"M4 13A8 8 0 0 0 18.2 17.6M20 20V15.5H15.5\"/></g><g transform=\"translate(0 0) scale(0) translate(-12 -12)\"><path d=\"M20 11A8 8 0 0 0 5.8 6.4M4 4V8.5H8.5\"/><path d=\"M4 13A8 8 0 0 0 18.2 17.6M20 20V15.5H15.5\"/></g>",
      "log-B5":"<path class=\"fl\" d=\"M3.53 8.95L1.28 7.65L1.28 4.15L3.53 5.45z\"/><path class=\"f\" d=\"M3.53 8.95L7.17 6.85L7.17 3.35L3.53 5.45z\"/><path class=\"ft\" d=\"M3.53 5.45L7.17 3.35L4.92 2.05L1.28 4.15z\"/><path class=\"fl\" d=\"M1.63 9.85L-0.28 8.75L-0.28 6.45L1.63 7.55z\"/><path class=\"f\" d=\"M1.63 9.85L3.19 8.95L3.19 6.65L1.63 7.55z\"/><path class=\"ft\" d=\"M1.63 7.55L3.19 6.65L1.28 5.55L-0.28 6.45z\"/><g transform=\"matrix(0.08 0.05 0 0.07 -0.28 6.45)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.05 -0.03 0 0.05 1.84 7.78)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 2.5 9.6)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 4.19 8.62)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 6.51 7.28)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M14.93 6.35L12.68 5.05L12.68 1.55L14.93 2.85z\"/><path class=\"f\" d=\"M14.93 6.35L18.57 4.25L18.57 0.75L14.93 2.85z\"/><path class=\"ft\" d=\"M14.93 2.85L18.57 0.75L16.32 -0.55L12.68 1.55z\"/><path class=\"fl\" d=\"M13.03 7.25L11.12 6.15L11.12 3.85L13.03 4.95z\"/><path class=\"f\" d=\"M13.03 7.25L14.59 6.35L14.59 4.05L13.03 4.95z\"/><path class=\"ft\" d=\"M13.03 4.95L14.59 4.05L12.68 2.95L11.12 3.85z\"/><g transform=\"matrix(0.08 0.05 0 0.07 11.12 3.85)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.05 -0.03 0 0.05 13.24 5.18)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 13.9 7)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.59 6.02)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 17.91 4.68)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><circle class=\"f\" cx=\"12\" cy=\"15.33\" r=\"1.67\"/><path class=\"f\" d=\"M9.25 22V18.66Q9.25 17.07 12 17.07Q14.75 17.07 14.75 18.66V22z\"/><path d=\"M10.91 22V25.19 M13.09 22V25.19\"/><path class=\"f\" d=\"M9.82 14.75Q12 11.85 14.18 14.75z\"/><path d=\"M10.98 17.36V22 M13.02 17.36V22\"/><path d=\"M10.12 15.18Q12 11.99 13.88 15.18M13.88 15.18L12.72 16.49\"/><path d=\"M7.6 15.4L9.6 17.6M16.6 13.6L14.4 17.2\" stroke-dasharray=\"1 1\"/>",
      "log-S1":"<path class=\"fl\" d=\"M6.2 20.8L5.91 20.63L5.91 11.63L6.2 11.8z\"/><path class=\"f\" d=\"M6.2 20.8L16.59 14.8L16.59 5.8L6.2 11.8z\"/><path class=\"ft\" d=\"M6.2 11.8L16.59 5.8L16.3 5.63L5.91 11.63z\"/><g transform=\"matrix(0.35 -0.2 0 0.32 7.24 11.92)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4 18Q8 10 12 13T20 6\" stroke-dasharray=\"1.5 1.5\"/></g><path class=\"f\" d=\"M7.93 18.6C6.65 17.32 6.25 16.2 6.25 15.48C6.25 13.88 9.61 13.88 9.61 15.48z\"/><circle cx=\"7.93\" cy=\"15.48\" r=\"0.64\"/><path class=\"f\" d=\"M11.92 14.5C10.64 13.22 10.24 12.1 10.24 11.38C10.24 9.78 13.6 9.78 13.6 11.38z\"/><circle cx=\"11.92\" cy=\"11.38\" r=\"0.64\"/><path class=\"f\" d=\"M15.38 9.1C14.1 7.82 13.7 6.7 13.7 5.98C13.7 4.38 17.06 4.38 17.06 5.98z\"/><circle cx=\"15.38\" cy=\"5.98\" r=\"0.64\"/>",
      "log-S2":"<path class=\"fl\" d=\"M5.94 20.65L5.51 20.4L5.51 8L5.94 8.25z\"/><path class=\"f\" d=\"M5.94 20.65L14.25 15.85L14.25 3.45L5.94 8.25z\"/><path class=\"ft\" d=\"M5.94 8.25L14.25 3.45L13.82 3.2L5.51 8z\"/><path class=\"fl\" d=\"M7.03 19.58L6.75 19.42L6.75 9L7.03 9.16z\"/><path class=\"f\" d=\"M7.03 19.58L13.68 15.74L13.68 5.32L7.03 9.16z\"/><path class=\"ft\" d=\"M7.03 9.16L13.68 5.32L13.41 5.16L6.75 9z\"/><g transform=\"matrix(0.22 -0.13 0 0.36 7.7 9.61)\"><path d=\"M2 12H22\"/><path d=\"M4 4H8V8H4zM10 3H14V7H10zM16 4H20V8H16z\"/><path d=\"M6 8V12M12 7V12M18 8V12\"/><circle cx=\"6\" cy=\"17.4\" r=\"2.2\"/><circle cx=\"12\" cy=\"18.6\" r=\"2.2\"/><circle cx=\"18\" cy=\"17.4\" r=\"2.2\"/></g><path class=\"fl\" d=\"M9.28 7.72L8.85 7.47L8.85 5.97L9.28 6.22z\"/><path class=\"f\" d=\"M9.28 7.72L11.78 6.28L11.78 4.78L9.28 6.22z\"/><path class=\"ft\" d=\"M9.28 6.22L11.78 4.78L11.34 4.53L8.85 5.97z\"/>",
      "log-S3":"<path class=\"fl\" d=\"M4.2 20.8L3.91 20.63L3.91 11.23L4.2 11.4z\"/><path class=\"f\" d=\"M4.2 20.8L13.73 15.3L13.73 5.9L4.2 11.4z\"/><path class=\"ft\" d=\"M4.2 11.4L13.73 5.9L13.43 5.73L3.91 11.23z\"/><g transform=\"matrix(0.32 -0.18 0 0.33 5.15 11.6)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 10H12V22M2 15H8V22\"/><path d=\"M4 12.5H9\" stroke-dasharray=\"1 1\"/><path d=\"M14 4H20V10H14zM14 4L20 10M17 4L20 7M14 7L17 10\"/></g><path class=\"f\" d=\"M15.49 11.2L16.49 11.2L17.59 14.8L14.39 14.8z\"/><path d=\"M15.09 12.9H16.89\"/><path class=\"f\" d=\"M18.69 11.6L19.69 11.6L20.79 15.2L17.59 15.2z\"/><path d=\"M18.29 13.3H20.09\"/>",
      "log-S4":"<path class=\"fl\" d=\"M5.6 19.28L2.97 17.77L2.97 14.33L5.6 15.85z\"/><path class=\"f\" d=\"M5.6 19.28L8.23 17.77L8.23 14.33L5.6 15.85z\"/><path class=\"ft\" d=\"M5.6 15.85L8.23 14.33L5.6 12.82L2.97 14.33z\"/><path class=\"fl\" d=\"M3.83 20.11L1.54 18.79L1.54 16.54L3.83 17.86z\"/><path class=\"f\" d=\"M3.83 20.11L5.54 19.12L5.54 16.88L3.83 17.86z\"/><path class=\"ft\" d=\"M3.83 17.86L5.54 16.88L3.26 15.56L1.54 16.54z\"/><g transform=\"matrix(0.1 0.06 0 0.06 1.54 16.61)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 4.69 19.88)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.1\"/><circle cx=\"0\" cy=\"0\" r=\"0.39\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.43 18.29)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.1\"/><circle cx=\"0\" cy=\"0\" r=\"0.39\"/></g><path class=\"fl\" d=\"M13.75 15.55L10.96 13.94L10.96 9.6L13.75 11.21z\"/><path class=\"f\" d=\"M13.75 15.55L18.9 12.58L18.9 8.24L13.75 11.21z\"/><path class=\"ft\" d=\"M13.75 11.21L18.9 8.24L16.11 6.63L10.96 9.6z\"/><path class=\"fl\" d=\"M11.39 16.67L9.02 15.31L9.02 12.45L11.39 13.82z\"/><path class=\"f\" d=\"M11.39 16.67L13.32 15.55L13.32 12.7L11.39 13.82z\"/><path class=\"ft\" d=\"M11.39 13.82L13.32 12.7L10.96 11.34L9.02 12.45z\"/><g transform=\"matrix(0.1 0.06 0 0.08 9.02 12.45)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.06 -0.03 0 0.06 11.65 14.1)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 12.47 16.35)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 14.68 15.08)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 17.97 13.18)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g>",
      "log-S5":"<path class=\"fl\" d=\"M5.4 20.6L-0.97 16.92L-0.97 11.4L5.4 15.08z\"/><path class=\"f\" d=\"M5.4 20.6L15.76 14.62L15.76 9.1L5.4 15.08z\"/><path class=\"ft\" d=\"M5.4 15.08L15.76 9.1L9.38 5.42L-0.97 11.4z\"/><path class=\"f\" d=\"M5.4 15.08L15.76 9.1L12.57 4.5L2.21 10.48z\"/><path class=\"f\" d=\"M5.4 15.08L-0.97 11.4L2.21 10.48z\"/><g transform=\"matrix(0.2 -0.12 0 0.19 6.2 15.54)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 6H22M2 10H22M2 14H22M2 18H22\"/></g><path class=\"fl\" d=\"M11.77 16.92L10.34 16.09L10.34 14.62L11.77 15.45z\"/><path class=\"f\" d=\"M11.77 16.92L13.21 16.09L13.21 14.62L11.77 15.45z\"/><path class=\"ft\" d=\"M11.77 15.45L13.21 14.62L11.77 13.79L10.34 14.62z\"/><path class=\"fl\" d=\"M13.53 15.91L12.09 15.08L12.09 13.61L13.53 14.44z\"/><path class=\"f\" d=\"M13.53 15.91L14.96 15.08L14.96 13.61L13.53 14.44z\"/><path class=\"ft\" d=\"M13.53 14.44L14.96 13.61L13.53 12.78L12.09 13.61z\"/><path class=\"f\" d=\"M7.39 6.49C5.95 5.05 5.5 3.79 5.5 2.98C5.5 1.18 9.28 1.18 9.28 2.98z\"/><circle cx=\"7.39\" cy=\"2.98\" r=\"0.72\"/>",
      "log-S6":"<path class=\"fl\" d=\"M6 20.6L3.04 18.89L3.04 18.32L6 20.03z\"/><path class=\"f\" d=\"M6 20.6L15.05 15.38L15.05 14.81L6 20.03z\"/><path class=\"ft\" d=\"M6 20.03L15.05 14.81L12.09 13.1L3.04 18.32z\"/><path class=\"fl\" d=\"M6 16.8L3.04 15.09L3.04 14.52L6 16.23z\"/><path class=\"f\" d=\"M6 16.8L15.05 11.58L15.05 11.01L6 16.23z\"/><path class=\"ft\" d=\"M6 16.23L15.05 11.01L12.09 9.3L3.04 14.52z\"/><path class=\"fl\" d=\"M6 13L3.04 11.29L3.04 10.72L6 12.43z\"/><path class=\"f\" d=\"M6 13L15.05 7.78L15.05 7.21L6 12.43z\"/><path class=\"ft\" d=\"M6 12.43L15.05 7.21L12.09 5.5L3.04 10.72z\"/><path class=\"fl\" d=\"M6 20.6L3.04 18.89L3.04 7.11L6 8.82z\"/><path class=\"f\" d=\"M6 20.6L6.49 20.32L6.49 8.54L6 8.82z\"/><path class=\"fl\" d=\"M14.56 15.66L11.59 13.95L11.59 2.17L14.56 3.88z\"/><path class=\"f\" d=\"M14.56 15.66L15.05 15.38L15.05 3.6L14.56 3.88z\"/><path class=\"fl\" d=\"M6.33 19.46L4.03 18.13L4.03 15.28L6.33 16.61z\"/><path class=\"f\" d=\"M6.33 19.46L9.62 17.56L9.62 14.71L6.33 16.61z\"/><path class=\"ft\" d=\"M6.33 16.61L9.62 14.71L7.32 13.38L4.03 15.28z\"/><g transform=\"matrix(0.1 -0.06 0 0.08 6.74 16.85)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M9.95 17.37L7.65 16.04L7.65 13.19L9.95 14.52z\"/><path class=\"f\" d=\"M9.95 17.37L13.73 15.19L13.73 12.34L9.95 14.52z\"/><path class=\"ft\" d=\"M9.95 14.52L13.73 12.34L11.43 11.01L7.65 13.19z\"/><g transform=\"matrix(0.08 -0.05 0 0.09 10.88 14.3)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"fl\" d=\"M6.33 15.66L4.03 14.33L4.03 11.48L6.33 12.81z\"/><path class=\"f\" d=\"M6.33 15.66L9.62 13.76L9.62 10.91L6.33 12.81z\"/><path class=\"ft\" d=\"M6.33 12.81L9.62 10.91L7.32 9.58L4.03 11.48z\"/><g transform=\"matrix(0.1 -0.06 0 0.08 6.74 13.05)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M10.11 13.48L7.81 12.15L7.81 9.3L10.11 10.63z\"/><path class=\"f\" d=\"M10.11 13.48L13.73 11.39L13.73 8.54L10.11 10.63z\"/><path class=\"ft\" d=\"M10.11 10.63L13.73 8.54L11.43 7.21L7.81 9.3z\"/><path class=\"fl\" d=\"M6.33 11.86L4.03 10.53L4.03 7.49L6.33 8.82z\"/><path class=\"f\" d=\"M6.33 11.86L9.62 9.96L9.62 6.92L6.33 8.82z\"/><path class=\"ft\" d=\"M6.33 8.82L9.62 6.92L7.32 5.59L4.03 7.49z\"/><path class=\"fl\" d=\"M10.11 9.68L7.81 8.35L7.81 5.3L10.11 6.64z\"/><path class=\"f\" d=\"M10.11 9.68L13.73 7.59L13.73 4.54L10.11 6.64z\"/><path class=\"ft\" d=\"M10.11 6.64L13.73 4.54L11.43 3.21L7.81 5.3z\"/>",
      "log-S7":"<path class=\"fl\" d=\"M7.03 16.89L3.61 14.92L3.61 9.6L7.03 11.57z\"/><path class=\"f\" d=\"M7.03 16.89L12.56 13.7L12.56 8.38L7.03 11.57z\"/><path class=\"ft\" d=\"M7.03 11.57L12.56 8.38L9.14 6.4L3.61 9.6z\"/><path class=\"fl\" d=\"M4.14 18.26L1.24 16.59L1.24 13.09L4.14 14.76z\"/><path class=\"f\" d=\"M4.14 18.26L6.51 16.89L6.51 13.4L4.14 14.76z\"/><path class=\"ft\" d=\"M4.14 14.76L6.51 13.4L3.61 11.72L1.24 13.09z\"/><g transform=\"matrix(0.12 0.07 0 0.1 1.24 13.09)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 4.47 15.11)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 5.47 17.87)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 8.03 16.39)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 11.57 14.35)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.15 -0.09 0 0.18 7.95 11.57)\"><path d=\"M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5\"/><path d=\"M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M3.5 10.2L7.4 9.6L6.2 5.9M20.5 13.8L16.6 14.4L17.8 18.1M3.5 13.8L7.4 14.4L6.2 18.1M20.5 10.2L16.6 9.6L17.8 5.9\"/></g><path class=\"fl\" d=\"M13.75 13.7L10.72 11.95L10.72 11.19L13.75 12.94z\"/><path class=\"f\" d=\"M13.75 13.7L17.3 11.65L17.3 10.89L13.75 12.94z\"/><path class=\"ft\" d=\"M13.75 12.94L17.3 10.89L14.27 9.14L10.72 11.19z\"/><path class=\"fl\" d=\"M13.61 12.71L11.25 11.34L11.25 9.22L13.61 10.58z\"/><path class=\"f\" d=\"M13.61 12.71L15.19 11.8L15.19 9.67L13.61 10.58z\"/><path class=\"ft\" d=\"M13.61 10.58L15.19 9.67L12.82 8.3L11.25 9.22z\"/><path class=\"fl\" d=\"M15.33 11.72L12.96 10.36L12.96 8.23L15.33 9.6z\"/><path class=\"f\" d=\"M15.33 11.72L16.91 10.81L16.91 8.68L15.33 9.6z\"/><path class=\"ft\" d=\"M15.33 9.6L16.91 8.68L14.54 7.32L12.96 8.23z\"/>",
      "log-S8":"<path class=\"fl\" d=\"M8.63 17.09L5.21 15.12L5.21 9.8L8.63 11.77z\"/><path class=\"f\" d=\"M8.63 17.09L14.16 13.9L14.16 8.58L8.63 11.77z\"/><path class=\"ft\" d=\"M8.63 11.77L14.16 8.58L10.74 6.6L5.21 9.8z\"/><path class=\"fl\" d=\"M5.74 18.46L2.84 16.79L2.84 13.29L5.74 14.96z\"/><path class=\"f\" d=\"M5.74 18.46L8.11 17.09L8.11 13.6L5.74 14.96z\"/><path class=\"ft\" d=\"M5.74 14.96L8.11 13.6L5.21 11.92L2.84 13.29z\"/><g transform=\"matrix(0.12 0.07 0 0.1 2.84 13.29)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 6.07 15.31)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.07 18.07)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 9.63 16.59)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 13.17 14.55)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M11.79 19.45L10.08 18.46L10.08 16.48L11.79 17.47z\"/><path class=\"f\" d=\"M11.79 19.45L13.77 18.31L13.77 16.33L11.79 17.47z\"/><path class=\"ft\" d=\"M11.79 17.47L13.77 16.33L12.06 15.34L10.08 16.48z\"/><circle class=\"f\" cx=\"17.85\" cy=\"10.44\" r=\"1.15\"/><path class=\"f\" d=\"M15.95 15.04V12.74Q15.95 11.64 17.85 11.64Q19.75 11.64 19.75 12.74V15.04z\"/><path d=\"M17.1 15.04V17.24 M18.6 15.04V17.24\"/><path class=\"f\" d=\"M16.35 10.04Q17.85 8.04 19.35 10.04z\"/><path d=\"M17.15 11.84V15.04 M18.55 11.84V15.04\"/><circle class=\"f\" cx=\"22.45\" cy=\"7.78\" r=\"1.15\"/><path class=\"f\" d=\"M20.55 12.38V10.08Q20.55 8.98 22.45 8.98Q24.35 8.98 24.35 10.08V12.38z\"/><path d=\"M21.7 12.38V14.58 M23.2 12.38V14.58\"/><path class=\"f\" d=\"M20.95 7.38Q22.45 5.38 23.95 7.38z\"/><path d=\"M21.75 9.18V12.38 M23.15 9.18V12.38\"/>",
      "log-S9":"<g transform=\"translate(-0.78 -0.45)\"><g transform=\"matrix(0.58 -0.33 0 0.67 8 5)\"><polygon class=\"f\" points=\"2.4,5.94 7,3.9 11,2.88 12.8,4.24 19.6,4.24 21.8,5.94 21,11.72 21.2,14.44 22.2,16.48 19,22.26 13.6,21.92 11.6,20.9 9.4,18.18 4,16.14 3.6,14.1 3.2,10.36\" stroke-linejoin=\"round\"/></g></g><g transform=\"matrix(0.58 -0.33 0 0.67 8 5)\"><polygon class=\"f\" points=\"2.4,5.94 7,3.9 11,2.88 12.8,4.24 19.6,4.24 21.8,5.94 21,11.72 21.2,14.44 22.2,16.48 19,22.26 13.6,21.92 11.6,20.9 9.4,18.18 4,16.14 3.6,14.1 3.2,10.36\" stroke-linejoin=\"round\"/></g><path class=\"f\" d=\"M17.24 7.48C16.28 6.52 15.98 5.68 15.98 5.14C15.98 3.94 18.5 3.94 18.5 5.14z\"/><circle cx=\"17.24\" cy=\"5.14\" r=\"0.48\"/><path class=\"f\" d=\"M14.93 13.57C13.97 12.61 13.67 11.77 13.67 11.23C13.67 10.03 16.19 10.03 16.19 11.23z\"/><circle cx=\"14.93\" cy=\"11.23\" r=\"0.48\"/><path class=\"f\" d=\"M14.47 4.09C13.51 3.13 13.21 2.29 13.21 1.75C13.21 0.55 15.73 0.55 15.73 1.75z\"/><circle cx=\"14.47\" cy=\"1.75\" r=\"0.48\"/><path class=\"f\" d=\"M12.5 9.76C11.54 8.8 11.24 7.96 11.24 7.42C11.24 6.22 13.76 6.22 13.76 7.42z\"/><circle cx=\"12.5\" cy=\"7.42\" r=\"0.48\"/>",
      "log-W1":"<path class=\"fl\" d=\"M3.6 20.8L3.31 20.63L3.31 11.23L3.6 11.4z\"/><path class=\"f\" d=\"M3.6 20.8L12.26 15.8L12.26 6.4L3.6 11.4z\"/><path class=\"ft\" d=\"M3.6 11.4L12.26 6.4L11.97 6.23L3.31 11.23z\"/><g transform=\"matrix(0.29 -0.17 0 0.33 4.47 11.65)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 14Q8 10 12 15T22 11\"/><path d=\"M5 5H10V9H5z\"/></g><g class=\"f\" transform=\"translate(16.06 10.2) scale(0.8) translate(-12 -12)\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21\"/></g>",
      "log-W2":"<path class=\"fl\" d=\"M6.4 20.8L6.05 20.6L6.05 9.6L6.4 9.8z\"/><path class=\"f\" d=\"M6.4 20.8L15.93 15.3L15.93 4.3L6.4 9.8z\"/><path class=\"ft\" d=\"M6.4 9.8L15.93 4.3L15.58 4.1L6.05 9.6z\"/><g transform=\"matrix(0.32 -0.18 0 0.39 7.35 10.13)\"><path d=\"M2 8H22M9 8V22M15 8V22\"/><path d=\"M3.6 11H7.4V14H3.6zM10.6 14.5H13.4V17.5H10.6zM16.6 11H19.4V14H16.6z\"/></g>",
      "log-W3":"<path class=\"fl\" d=\"M10.8 16.13L6.55 13.68L6.55 9.62L10.8 12.07z\"/><path class=\"f\" d=\"M10.8 16.13L16.86 12.63L16.86 8.57L10.8 12.07z\"/><path class=\"ft\" d=\"M10.8 12.07L16.86 8.57L12.61 6.12L6.55 9.62z\"/><g transform=\"matrix(0.15 -0.09 0 0.13 11.52 12.49)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 6H22M2 10H22M2 14H22M2 18H22\"/></g><path class=\"fl\" d=\"M5.82 18.09L2.67 16.27L2.67 11.37L5.82 13.19z\"/><path class=\"f\" d=\"M5.82 18.09L10.43 15.43L10.43 10.53L5.82 13.19z\"/><path class=\"ft\" d=\"M5.82 13.19L10.43 10.53L7.28 8.71L2.67 11.37z\"/><path class=\"fl\" d=\"M3.16 19.35L0.49 17.81L0.49 14.59L3.16 16.13z\"/><path class=\"f\" d=\"M3.16 19.35L5.34 18.09L5.34 14.87L3.16 16.13z\"/><path class=\"ft\" d=\"M3.16 16.13L5.34 14.87L2.67 13.33L0.49 14.59z\"/><g transform=\"matrix(0.11 0.06 0 0.09 0.49 14.59)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.06 -0.04 0 0.07 3.46 16.44)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 4.38 18.99)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 6.65 17.68)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 9.6 15.98)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M13.58 16.2L12.01 15.29L12.01 13.47L13.58 14.38z\"/><path class=\"f\" d=\"M13.58 16.2L15.65 15.01L15.65 13.19L13.58 14.38z\"/><path class=\"ft\" d=\"M13.58 14.38L15.65 13.19L14.07 12.28L12.01 13.47z\"/>",
      "log-W4":"<path class=\"fl\" d=\"M10.63 17.29L7.21 15.32L7.21 10L10.63 11.97z\"/><path class=\"f\" d=\"M10.63 17.29L16.16 14.1L16.16 8.78L10.63 11.97z\"/><path class=\"ft\" d=\"M10.63 11.97L16.16 8.78L12.74 6.8L7.21 10z\"/><path class=\"fl\" d=\"M7.74 18.66L4.84 16.99L4.84 13.49L7.74 15.16z\"/><path class=\"f\" d=\"M7.74 18.66L10.11 17.29L10.11 13.8L7.74 15.16z\"/><path class=\"ft\" d=\"M7.74 15.16L10.11 13.8L7.21 12.12L4.84 13.49z\"/><g transform=\"matrix(0.12 0.07 0 0.1 4.84 13.49)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 8.07 15.51)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 9.07 18.27)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 11.63 16.79)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.17 14.75)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path d=\"M6.75 22.56Q13.95 20.06 20.95 14.76\" stroke-dasharray=\"1.3 1.3\"/><path class=\"f\" d=\"M22.35 14.56C20.75 12.96 20.25 11.56 20.25 10.66C20.25 8.66 24.45 8.66 24.45 10.66z\"/><circle cx=\"22.35\" cy=\"10.66\" r=\"0.8\"/>",
      "log-W5":"<path class=\"fl\" d=\"M12.74 14.2L8.98 12.03L8.98 8.56L12.74 10.73z\"/><path class=\"f\" d=\"M12.74 14.2L17.57 11.41L17.57 7.94L12.74 10.73z\"/><path class=\"ft\" d=\"M12.74 10.73L17.57 7.94L13.81 5.77L8.98 8.56z\"/><g transform=\"matrix(0.13 -0.07 0 0.11 13.38 11.1)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 6H22M2 10H22M2 14H22M2 18H22\"/></g><path class=\"fl\" d=\"M4.15 18.35L1.36 16.74L1.36 12.4L4.15 14.01z\"/><path class=\"f\" d=\"M4.15 18.35L8.77 15.69L8.77 11.35L4.15 14.01z\"/><path class=\"ft\" d=\"M4.15 14.01L8.77 11.35L5.97 9.74L1.36 12.4z\"/><path class=\"fl\" d=\"M1.79 19.47L-0.58 18.11L-0.58 15.25L1.79 16.62z\"/><path class=\"f\" d=\"M1.79 19.47L3.72 18.35L3.72 15.5L1.79 16.62z\"/><path class=\"ft\" d=\"M1.79 16.62L3.72 15.5L1.36 14.14L-0.58 15.25z\"/><g transform=\"matrix(0.1 0.06 0 0.08 -0.58 15.25)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.06 -0.03 0 0.06 2.05 16.9)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 2.87 19.15)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 4.98 17.94)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 7.93 16.23)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M4.26 17.67L2.21 16.49L2.21 14.63L4.26 15.81z\"/><path class=\"f\" d=\"M4.26 17.67L6.94 16.12L6.94 14.26L4.26 15.81z\"/><path class=\"ft\" d=\"M4.26 15.81L6.94 14.26L4.9 13.08L2.21 14.63z\"/><g transform=\"matrix(0.09 -0.05 0 0.05 4.52 15.97)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g>",
      "tent-B1":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.82 8.68 8.22Q12.02 14.2 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 8.22Q8.43 14.91 7.6 21.2\"/><g transform=\"translate(3.4 4.2) scale(0.5) translate(-12 -12)\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M4.9 19.1L7 17M17 7L19.1 4.9\"/></g><g class=\"f\" transform=\"translate(20.2 4) scale(0.5) translate(-12 -12)\"><path d=\"M7 17.5A4.2 4.2 0 0 1 6.5 9.2A5.8 5.8 0 0 1 17.7 10.2A3.7 3.7 0 0 1 17.5 17.5z\"/></g><g transform=\"translate(20.2 8.2) scale(0.5) translate(-12 -12)\"><path d=\"M8.5 20L7.5 22.5M12.5 20L11.5 22.5M16.5 20L15.5 22.5\"/></g>",
      "tent-B2":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.72 8.68 7.82Q12.02 14.09 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 7.82Q8.43 14.71 7.6 21.2\"/><path d=\"M3 2.2Q3 4.6 5.4 4.6Q3 4.6 3 7Q3 4.6 0.6 4.6Q3 4.6 3 2.2z\"/><path d=\"M20.6 3.8Q20.6 5.8 22.6 5.8Q20.6 5.8 20.6 7.8Q20.6 5.8 18.6 5.8Q20.6 5.8 20.6 3.8z\"/><path d=\"M21 14Q21 15.4 22.4 15.4Q21 15.4 21 16.8Q21 15.4 19.6 15.4Q21 15.4 21 14z\"/><g transform=\"translate(20.4 20.4) scale(0.4) translate(-12 -12)\"><path d=\"M4 7H8L9.5 4.5H14.5L16 7H20V19H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.8\"/></g>",
      "tent-B3":"<path class=\"fl\" d=\"M4.4 20.8L4.11 20.63L4.11 11.63L4.4 11.8z\"/><path class=\"f\" d=\"M4.4 20.8L13.06 15.8L13.06 6.8L4.4 11.8z\"/><path class=\"ft\" d=\"M4.4 11.8L13.06 6.8L12.77 6.63L4.11 11.63z\"/><g transform=\"matrix(0.29 -0.17 0 0.32 5.27 12.02)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4.6 12Q4 6 9 5Q12 3.8 15 5.4Q20 6 19.6 12Q20 18 14 19Q11 21 9 19Q4 18.6 4.6 12z\"/><path d=\"M7 11H13V15H7z\"/><circle cx=\"15.2\" cy=\"7.6\" r=\"1.8\"/></g><path class=\"f\" d=\"M14.48 19Q16.52 17.72 18.12 14.5Q19.72 17.42 21.76 18.4Q19.68 19.06 17.6 20.8Q16.04 19.36 14.48 19z\"/><path d=\"M18.12 14.5Q17.97 17.77 17.6 20.8\"/>",
      "tent-B4":"<path class=\"fl\" d=\"M7.86 17.03L5.3 15.55L5.3 13.05L7.86 14.53z\"/><path class=\"f\" d=\"M7.86 17.03L13.27 13.91L13.27 11.41L7.86 14.53z\"/><path class=\"ft\" d=\"M7.86 14.53L13.27 11.41L10.7 9.93L5.3 13.05z\"/><g transform=\"matrix(0.2 -0.11 0 0.07 8.2 14.73)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M8 3V21\"/><path d=\"M15 3V21\"/></g><path d=\"M8 18.51L8 13.83\"/><path d=\"M15.43 14.22L15.43 9.54\"/><path d=\"M10.43 11.34L10.43 6.66\"/><path d=\"M3 15.63L3 10.95\"/><path class=\"f\" d=\"M3 11.1Q6.48 9.45 9.22 5.56Q11.95 8.75 15.43 9.7Q11.72 10.98 8 13.99Q5.5 11.69 3 11.1z\"/><path d=\"M9.22 5.56Q9.02 9.93 8 13.99\"/><circle class=\"f\" cx=\"4.08\" cy=\"17.9\" r=\"1.26\"/><path class=\"f\" d=\"M1.99 22.96V20.43Q1.99 19.22 4.08 19.22Q6.17 19.22 6.17 20.43V22.96z\"/><path d=\"M3.26 22.96V25.38 M4.91 22.96V25.38\"/><path class=\"f\" d=\"M2.43 17.46Q4.08 15.26 5.73 17.46z\"/><path d=\"M3.31 19.44V22.96 M4.85 19.44V22.96\"/><circle class=\"f\" cx=\"17.32\" cy=\"10.25\" r=\"1.26\"/><path class=\"f\" d=\"M15.23 15.31V12.78Q15.23 11.57 17.32 11.57Q19.41 11.57 19.41 12.78V15.31z\"/><path d=\"M16.5 15.31V17.73 M18.15 15.31V17.73\"/><path class=\"f\" d=\"M15.67 9.81Q17.32 7.61 18.97 9.81z\"/><path d=\"M16.55 11.79V15.31 M18.09 11.79V15.31\"/>",
      "tent-B5":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.72 8.68 7.82Q12.02 14.09 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 7.82Q8.43 14.71 7.6 21.2\"/><g class=\"f\" transform=\"translate(20 5) scale(0.55) translate(-12 -12)\"><circle cx=\"12\" cy=\"13.5\" r=\"8\"/><path d=\"M12 9V13.5L15 15.5M9.5 2.5H14.5M12 2.5V5.5M19 6.2L20.6 4.6\"/></g><g transform=\"translate(20 5.9) scale(0.3) translate(-12 -12)\"><path d=\"M13 2L4 13.5H11L10 22L20 10H13z\"/></g><path d=\"M0.6 9H3.4M0.6 12.6H2.6\"/>",
      "tent-S1":"<path class=\"fl\" d=\"M7.04 19.65L3.77 17.76L3.77 14.7L7.04 16.59z\"/><path class=\"f\" d=\"M7.04 19.65L14.06 15.6L14.06 12.54L7.04 16.59z\"/><path class=\"ft\" d=\"M7.04 16.59L14.06 12.54L10.79 10.65L3.77 14.7z\"/><g transform=\"matrix(0.26 -0.15 0 0.09 7.43 16.82)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M8 3V21\"/><path d=\"M15 3V21\"/></g><path d=\"M7.2 21.36L7.2 15.6\"/><path d=\"M17.33 15.51L17.33 9.75\"/><path d=\"M10.79 11.73L10.79 5.97\"/><path d=\"M0.65 17.58L0.65 11.82\"/><path class=\"f\" d=\"M0.65 12.18Q5.32 10.06 8.99 5.21Q12.66 9.03 17.33 10.11Q12.27 11.96 7.2 15.96Q3.93 12.99 0.65 12.18z\"/><path d=\"M8.99 5.21Q8.77 10.76 7.2 15.96\"/>",
      "tent-S2":"<path class=\"fl\" d=\"M4.67 17.81L3.36 17.05L3.36 14.03L4.67 14.78z\"/><path class=\"f\" d=\"M4.67 17.81L10.49 14.45L10.49 11.42L4.67 14.78z\"/><path class=\"ft\" d=\"M4.67 14.78L10.49 11.42L9.18 10.67L3.36 14.03z\"/><path class=\"fl\" d=\"M6.27 18.73L4.53 17.72L4.53 16.21L6.27 17.22z\"/><path class=\"f\" d=\"M6.27 18.73L12.09 15.37L12.09 13.86L6.27 17.22z\"/><path class=\"ft\" d=\"M6.27 17.22L12.09 13.86L10.35 12.85L4.53 16.21z\"/><path class=\"fl\" d=\"M6.27 17.67L4.53 16.67L4.53 15.3L6.27 16.31z\"/><path class=\"f\" d=\"M6.27 17.67L7.17 17.15L7.17 15.79L6.27 16.31z\"/><path class=\"ft\" d=\"M6.27 16.31L7.17 15.79L5.43 14.78L4.53 15.3z\"/><path class=\"fl\" d=\"M11.19 14.83L9.44 13.83L9.44 12.47L11.19 13.47z\"/><path class=\"f\" d=\"M11.19 14.83L12.09 14.31L12.09 12.95L11.19 13.47z\"/><path class=\"ft\" d=\"M11.19 13.47L12.09 12.95L10.35 11.94L9.44 12.47z\"/><path class=\"fl\" d=\"M9.33 18.98L8.02 18.23L8.02 17.05L9.33 17.81z\"/><path class=\"f\" d=\"M9.33 18.98L11.8 17.56L11.8 16.38L9.33 17.81z\"/><path class=\"ft\" d=\"M9.33 17.81L11.8 16.38L10.49 15.62L8.02 17.05z\"/><path d=\"M7 21L7 15.46\"/><path d=\"M16.46 15.54L16.46 10\"/><path d=\"M9.91 11.76L9.91 6.22\"/><path d=\"M0.45 17.22L0.45 11.68\"/><path class=\"f\" d=\"M0.45 12.01Q4.93 10.1 8.45 5.63Q11.98 9.26 16.46 10.33Q11.73 12.05 7 15.79Q3.73 12.89 0.45 12.01z\"/><path d=\"M8.45 5.63Q8.24 10.88 7 15.79\"/><path d=\"M8.75 21.67L8.75 19.82\"/><path d=\"M12.09 19.74L12.09 17.89\"/><path d=\"M15.44 17.81L15.44 15.96\"/><path stroke-dasharray=\"1.2 1\" d=\"M8.75 19.99L15.44 16.13\"/>",
      "tent-S3":"<path class=\"fl\" d=\"M5.19 20.06L2.62 18.58L2.62 16.09L5.19 17.57z\"/><path class=\"f\" d=\"M5.19 20.06L7.76 18.58L7.76 16.09L5.19 17.57z\"/><path class=\"ft\" d=\"M5.19 17.57L7.76 16.09L5.19 14.6L2.62 16.09z\"/><g transform=\"matrix(0.08 -0.05 0 0.07 5.53 17.76)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M7.89 18.5L5.32 17.02L5.32 14.53L7.89 16.01z\"/><path class=\"f\" d=\"M7.89 18.5L10.46 17.02L10.46 14.53L7.89 16.01z\"/><path class=\"ft\" d=\"M7.89 16.01L10.46 14.53L7.89 13.04L5.32 14.53z\"/><g transform=\"matrix(0.08 -0.05 0 0.07 8.23 16.2)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M10.59 16.94L8.03 15.46L8.03 12.97L10.59 14.45z\"/><path class=\"f\" d=\"M10.59 16.94L13.16 15.46L13.16 12.97L10.59 14.45z\"/><path class=\"ft\" d=\"M10.59 14.45L13.16 12.97L10.59 11.48L8.03 12.97z\"/><g transform=\"matrix(0.08 -0.05 0 0.07 10.93 14.64)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M13.3 15.38L10.73 13.9L10.73 11.41L13.3 12.89z\"/><path class=\"f\" d=\"M13.3 15.38L15.86 13.9L15.86 11.41L13.3 12.89z\"/><path class=\"ft\" d=\"M13.3 12.89L15.86 11.41L13.3 9.92L10.73 11.41z\"/><g transform=\"matrix(0.08 -0.05 0 0.07 13.63 13.08)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path d=\"M5.59 21.39L5.59 16.4\"/><path d=\"M18.16 14.14L18.16 9.14\"/><path d=\"M13.03 11.17L13.03 6.18\"/><path d=\"M0.46 18.43L0.46 13.43\"/><path class=\"f\" d=\"M0.46 13.75Q5.42 11.33 9.31 6.61Q13.2 9.19 18.16 9.46Q11.88 12.15 5.59 16.71Q3.03 14.29 0.46 13.75z\"/><path d=\"M9.31 6.61Q9.11 11.82 5.59 16.71\"/>",
      "tent-S4":"<path class=\"fl\" d=\"M4.4 20.8L4.11 20.63L4.11 11.63L4.4 11.8z\"/><path class=\"f\" d=\"M4.4 20.8L13.06 15.8L13.06 6.8L4.4 11.8z\"/><path class=\"ft\" d=\"M4.4 11.8L13.06 6.8L12.77 6.63L4.11 11.63z\"/><g transform=\"matrix(0.29 -0.17 0 0.32 5.27 12.02)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 8Q8 4 14 8T22 6M2 13Q9 9 15 13T22 11M2 18Q9 14 14 18T22 16\" stroke-dasharray=\"1 1\"/><path d=\"M5 10Q5 5.5 10 6Q14 4.6 17 7.4Q20 11 17.6 15Q15 19 10 17.6Q5 17 5 10z\"/></g><path class=\"f\" d=\"M14.48 19Q16.52 17.72 18.12 14.5Q19.72 17.42 21.76 18.4Q19.68 19.06 17.6 20.8Q16.04 19.36 14.48 19z\"/><path d=\"M18.12 14.5Q17.97 17.77 17.6 20.8\"/>",
      "tent-S5":"<path class=\"f\" d=\"M0.26 13.24Q3.63 11.17 6.29 6Q8.94 10.65 12.31 12.2Q8.85 13.48 5.39 16.2Q2.82 14 0.26 13.24z\"/><path d=\"M6.29 6Q6.09 11.26 5.39 16.2\"/><circle class=\"f\" cx=\"3.72\" cy=\"15.32\" r=\"1.38\"/><path class=\"f\" d=\"M1.44 20.84V18.08Q1.44 16.76 3.72 16.76Q6 16.76 6 18.08V20.84z\"/><path d=\"M2.82 20.84V23.48 M4.62 20.84V23.48\"/><path class=\"f\" d=\"M1.92 14.84Q3.72 12.44 5.52 14.84z\"/><path d=\"M2.88 17V20.84 M4.56 17V20.84\"/><path d=\"M5.32 17.84L7.92 15.44\"/><path class=\"f\" d=\"M7.32 14.44L9.52 15.84L8.92 16.84L6.72 15.44z\"/><circle class=\"f\" cx=\"16.89\" cy=\"7.72\" r=\"1.38\"/><path class=\"f\" d=\"M14.61 13.24V10.48Q14.61 9.16 16.89 9.16Q19.17 9.16 19.17 10.48V13.24z\"/><path d=\"M15.99 13.24V15.88 M17.79 13.24V15.88\"/><path class=\"f\" d=\"M15.09 7.24Q16.89 4.84 18.69 7.24z\"/><path d=\"M16.05 9.4V13.24 M17.73 9.4V13.24\"/><path d=\"M4.72 22.84L15.89 15.24\" stroke-dasharray=\"1.2 1\"/>",
      "tent-S6":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.72 8.68 7.82Q12.02 14.09 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 7.82Q8.43 14.71 7.6 21.2\"/><path d=\"M1.1 15.65Q4.6 20.8 7.6 21.4Q10.8 22 16.26 14.4\"/><circle class=\"f\" cx=\"2.9\" cy=\"17.25\" r=\"0.75\"/><circle class=\"f\" cx=\"5.6\" cy=\"21.1\" r=\"0.75\"/><circle class=\"f\" cx=\"7.6\" cy=\"22\" r=\"0.75\"/><circle class=\"f\" cx=\"9.8\" cy=\"22.1\" r=\"0.75\"/><circle class=\"f\" cx=\"14.66\" cy=\"15\" r=\"0.75\"/><path d=\"M2.6 3Q2.6 5 4.6 5Q2.6 5 2.6 7Q2.6 5 0.6 5Q2.6 5 2.6 3z\"/><path d=\"M21.2 4.9Q21.2 6.6 22.9 6.6Q21.2 6.6 21.2 8.3Q21.2 6.6 19.5 6.6Q21.2 6.6 21.2 4.9z\"/><path d=\"M20.6 15.3Q20.6 16.6 21.9 16.6Q20.6 16.6 20.6 17.9Q20.6 16.6 19.3 16.6Q20.6 16.6 20.6 15.3z\"/>",
      "tent-S7":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.82 8.68 8.22Q12.02 14.2 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 8.22Q8.43 14.91 7.6 21.2\"/><path d=\"M7.4 9.32C7.62 9.85 8.15 10.22 8.15 10.79A0.75 0.75 0 0 1 6.65 10.79C6.65 10.22 7.18 9.85 7.4 9.32z\"/><path d=\"M12 11.92C12.22 12.45 12.75 12.82 12.75 13.39A0.75 0.75 0 0 1 11.25 13.39C11.25 12.82 11.78 12.45 12 11.92z\"/><path d=\"M5.6 14.32C5.82 14.85 6.35 15.22 6.35 15.79A0.75 0.75 0 0 1 4.85 15.79C4.85 15.22 5.38 14.85 5.6 14.32z\"/><path d=\"M10.6 16.33C10.82 16.85 11.35 17.23 11.35 17.79A0.75 0.75 0 0 1 9.85 17.79C9.85 17.23 10.38 16.85 10.6 16.33z\"/><g class=\"f\" transform=\"translate(19.6 4.2) scale(0.46) translate(-12 -12)\"><path d=\"M7 17.5A4.2 4.2 0 0 1 6.5 9.2A5.8 5.8 0 0 1 17.7 10.2A3.7 3.7 0 0 1 17.5 17.5z\"/></g><g transform=\"translate(19.6 8) scale(0.44) translate(-12 -12)\"><path d=\"M8.5 20L7.5 22.5M12.5 20L11.5 22.5M16.5 20L15.5 22.5\"/></g>",
      "tent-S8":"<path class=\"fl\" d=\"M4 20.8L3.71 20.63L3.71 11.63L4 11.8z\"/><path class=\"f\" d=\"M4 20.8L12.66 15.8L12.66 6.8L4 11.8z\"/><path class=\"ft\" d=\"M4 11.8L12.66 6.8L12.37 6.63L3.71 11.63z\"/><g transform=\"matrix(0.29 -0.17 0 0.32 4.87 12.02)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4 5Q4 3 8 3.4Q11 3.6 11 6Q11 9 7.5 9Q4 9 4 5z\"/><path d=\"M13 12Q13 9.4 17 9.8Q20 10.2 20 13Q20 16.4 16.4 16.4Q13 16.4 13 12z\"/><path d=\"M4 13H10V19H4z\"/></g><path class=\"f\" d=\"M14.87 14.6L22.27 6.2L24.27 8.2L15.87 16.4L14.87 14.6z\"/>",
      "tent-S9":"<path class=\"f\" d=\"M0.64 17.88Q4.33 15.44 7.22 9.23Q10.12 14.96 13.8 16.93Q10.1 18.21 6.4 21.2Q3.52 18.68 0.64 17.88z\"/><path d=\"M7.22 9.23Q6.99 15.4 6.4 21.2\"/><path d=\"M14.4 16.83L16.8 6.83\"/><path d=\"M18 16.83L20.4 6.83\"/><path d=\"M14.88 14.83L18.48 14.83\"/><path d=\"M15.36 12.83L18.96 12.83\"/><path d=\"M15.84 10.83L19.44 10.83\"/><path d=\"M16.32 8.83L19.92 8.83\"/><circle class=\"f\" cx=\"18.8\" cy=\"5.46\" r=\"1.09\"/><path class=\"f\" d=\"M17 9.83V7.64Q17 6.6 18.8 6.6Q20.61 6.6 20.61 7.64V9.83z\"/><path d=\"M18.09 9.83V11.92 M19.51 9.83V11.92\"/><path class=\"f\" d=\"M17.38 5.08Q18.8 3.18 20.23 5.08z\"/><path d=\"M18.14 6.79V9.83 M19.47 6.79V9.83\"/><g class=\"f\" transform=\"translate(3 4) scale(0.46) translate(-12 -12)\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/></g>",
      "tent-W1":"<path class=\"fl\" d=\"M3.6 20.8L3.31 20.63L3.31 11.23L3.6 11.4z\"/><path class=\"f\" d=\"M3.6 20.8L12.26 15.8L12.26 6.4L3.6 11.4z\"/><path class=\"ft\" d=\"M3.6 11.4L12.26 6.4L11.97 6.23L3.31 11.23z\"/><g transform=\"matrix(0.29 -0.17 0 0.33 4.47 11.65)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M2 14Q8 10 12 15T22 11\"/><path d=\"M5 5H10V9H5z\"/></g><g class=\"f\" transform=\"translate(16.06 10.2) scale(0.8) translate(-12 -12)\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21\"/></g>",
      "tent-W2":"<path class=\"f\" d=\"M1.78 10.6Q3.58 9.83 5 7.75Q6.42 9.83 8.22 10.6Q6.61 10.97 5 12.46Q3.39 10.97 1.78 10.6z\"/><path d=\"M5 7.75Q4.84 10.23 5 12.46\"/><path class=\"f\" d=\"M8.78 10.6Q10.58 9.57 12 6.76Q13.42 9.57 15.22 10.6Q13.61 10.97 12 12.46Q10.39 10.97 8.78 10.6z\"/><path d=\"M12 6.76Q11.85 9.73 12 12.46\"/><path class=\"f\" d=\"M15.78 10.6Q17.58 9.83 19 7.75Q20.42 9.83 22.22 10.6Q20.61 10.97 19 12.46Q17.39 10.97 15.78 10.6z\"/><path d=\"M19 7.75Q18.84 10.23 19 12.46\"/><path class=\"fl\" d=\"M6.2 23.6L5.91 23.43L5.91 16.03L6.2 16.2z\"/><path class=\"f\" d=\"M6.2 23.6L14.86 18.6L14.86 11.2L6.2 16.2z\"/><path class=\"ft\" d=\"M6.2 16.2L14.86 11.2L14.57 11.03L5.91 16.03z\"/><g transform=\"matrix(0.29 -0.17 0 0.26 7.07 16.29)\"><path d=\"M2 2H22V22H2z\"/><path d=\"M4 6H10V12H4zM13 8H20V16H13z\"/></g>",
      "tent-W3":"<path class=\"fl\" d=\"M7.36 17.42L3.94 15.44L3.94 14.76L7.36 16.73z\"/><path class=\"f\" d=\"M7.36 17.42L18.16 11.18L18.16 10.5L7.36 16.73z\"/><path class=\"ft\" d=\"M7.36 16.73L18.16 10.5L14.74 8.52L3.94 14.76z\"/><path class=\"fl\" d=\"M4.34 18.86L1.44 17.19L1.44 14.15L4.34 15.82z\"/><path class=\"f\" d=\"M4.34 18.86L6.71 17.49L6.71 14.45L4.34 15.82z\"/><path class=\"ft\" d=\"M4.34 15.82L6.71 14.45L3.81 12.78L1.44 14.15z\"/><g transform=\"matrix(0.12 0.07 0 0.08 1.44 14.22)\"><path d=\"M3 3H21V12H3z\"/></g><path class=\"fl\" d=\"M7.5 16.35L4.73 14.76L4.73 12.17L7.5 13.77z\"/><path class=\"f\" d=\"M7.5 16.35L11.31 14.15L11.31 11.56L7.5 13.77z\"/><path class=\"ft\" d=\"M7.5 13.77L11.31 11.56L8.55 9.97L4.73 12.17z\"/><g transform=\"matrix(0.13 -0.08 0 0.08 7.83 13.96)\"><path d=\"M2 3H22V21H2z\"/><path d=\"M12 3V21\"/></g><path class=\"fl\" d=\"M11.45 13.62L9.73 12.63L9.73 10.8L11.45 11.79z\"/><path class=\"f\" d=\"M11.45 13.62L15.13 11.49L15.13 9.66L11.45 11.79z\"/><path class=\"ft\" d=\"M11.45 11.79L15.13 9.66L13.42 8.68L9.73 10.8z\"/><path d=\"M12.55 12.98L12.55 11.15\"/><path d=\"M14.03 12.13L14.03 10.3\"/><path class=\"fl\" d=\"M11.45 11.79L9.73 10.8L9.73 8.98L11.45 9.97z\"/><path class=\"f\" d=\"M11.45 11.79L15.13 9.66L15.13 7.84L11.45 9.97z\"/><path class=\"ft\" d=\"M11.45 9.97L15.13 7.84L13.42 6.85L9.73 8.98z\"/><path d=\"M12.55 11.15L12.55 9.33\"/><path d=\"M14.03 10.3L14.03 8.48\"/><g transform=\"matrix(0.87 -0.5 0 1 5.52 18.56)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 8.29 16.96)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g><g transform=\"matrix(0.87 -0.5 0 1 15.79 12.63)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.2\"/><circle cx=\"0\" cy=\"0\" r=\"0.42\"/></g>",
      "tent-W4":"<path class=\"f\" d=\"M1.1 17.45Q5.35 14.77 8.68 8.02Q12.02 14.15 16.26 16.2Q11.93 17.8 7.6 21.2Q4.35 18.43 1.1 17.45z\"/><path d=\"M8.68 8.02Q8.43 14.81 7.6 21.2\"/><g class=\"f\" transform=\"translate(20 6) scale(0.62) translate(-12 -12)\"><path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/></g><circle cx=\"4.2\" cy=\"4.6\" r=\"3.2\"/><g transform=\"translate(4.2 4.8) scale(0.2) translate(-12 -12)\"><path d=\"M4.5 12.5L9.5 17.5L19.5 6.5\"/></g>",
      "tent-W5":"<path class=\"fl\" d=\"M9.7 16.83L6.19 14.8L6.19 9.34L9.7 11.37z\"/><path class=\"f\" d=\"M9.7 16.83L15.65 13.39L15.65 7.93L9.7 11.37z\"/><path class=\"ft\" d=\"M9.7 11.37L15.65 7.93L12.13 5.91L6.19 9.34z\"/><path class=\"fl\" d=\"M6.73 18.23L3.76 16.51L3.76 12.93L6.73 14.64z\"/><path class=\"f\" d=\"M6.73 18.23L9.16 16.83L9.16 13.24L6.73 14.64z\"/><path class=\"ft\" d=\"M6.73 14.64L9.16 13.24L6.19 11.52L3.76 12.93z\"/><g transform=\"matrix(0.12 0.07 0 0.1 3.76 12.93)\"><path d=\"M3 3H21V12H3z\"/></g><g transform=\"matrix(0.07 -0.04 0 0.08 7.07 14.99)\"><path d=\"M2 3H22V21H2z\"/></g><g transform=\"matrix(0.87 -0.5 0 1 8.09 17.83)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 10.77 16.29)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><g transform=\"matrix(0.87 -0.5 0 1 14.58 14.09)\"><circle class=\"f\" cx=\"0\" cy=\"0\" r=\"1.3\"/><circle cx=\"0\" cy=\"0\" r=\"0.45\"/></g><path class=\"fl\" d=\"M9.43 16.05L7.54 14.95L7.54 12.61L9.43 13.71z\"/><path class=\"f\" d=\"M9.43 16.05L13.75 13.55L13.75 11.21L9.43 13.71z\"/><path class=\"ft\" d=\"M9.43 13.71L13.75 11.21L11.86 10.12L7.54 12.61z\"/><path d=\"M10.73 15.3L10.73 12.96\"/><path d=\"M12.46 14.3L12.46 11.96\"/><path class=\"fl\" d=\"M9.43 13.71L7.54 12.61L7.54 10.27L9.43 11.37z\"/><path class=\"f\" d=\"M9.43 13.71L13.75 11.21L13.75 8.87L9.43 11.37z\"/><path class=\"ft\" d=\"M9.43 11.37L13.75 8.87L11.86 7.78L7.54 10.27z\"/><path d=\"M10.73 12.96L10.73 10.62\"/><path d=\"M12.46 11.96L12.46 9.62\"/><path d=\"M1 21H8M5.6 19.6L8 21L5.6 22.4\"/>",
    });
    const DEPT_ICON_RULES = [
      [/scenograf/, 'stage'],
      [/busy|ciężarow/, 'truck'],
      [/koordynacja logistyki|całego eventu/, 'layers'],
      [/dojazd|trasa|całej polsce|zjazd|dowoz|dowóz/, 'route'],
      [/wodoodporn|pogod|deszcz|każdych warunk/, 'weather'],
      [/oświetl/, 'spot'],
      [/szacun|zapotrzeb|zarządzan/, 'check'],
      [/haccp|bezpiecz|ochron|pewno|spok/, 'shield'],
      [/koncesj|formalno|zgod|raport|rozlicz/, 'doc'],
      [/kosztorys|budżet|koszt|oszczędn/, 'coins'],
      [/namiot|zadasz|poszyci|stretch/, 'tent'],
      [/samochod/, 'truck'],
      [/hoshizaki|maszyn|fabryka lodu|w fabryce/, 'factory'],
      [/kostka/, 'ice'],
      [/pojemnik|zamraża/, 'box'],
      [/harmonogram|planowan|punktual|plan transportu|plany dojazd/, 'calendar'],
      [/obsług|ekip|koordynat|partner|podwykonaw|zespół|kadr/, 'people'],
      [/lód|lodu|lodow|kostk|hoshizaki|mroż|zamraż|chłod/, 'ice'],
      [/magazyn|przechowy|zaplecz|pojemnik/, 'warehouse'],
      [/transport|dostaw|dowóz|dowozy|załadun|rozładun|samochod|logisty|zjazd/, 'truck'],
      [/teren|wizja|dojazd|polsce|rysunk/, 'map'],
      [/harmonogram|planowan|punktual|plan /, 'calendar'],
      [/sprzedaż|fiskal|zamówien/, 'cart'],
      [/obsług|ekip|koordynat|partner|podwykonaw|zespół|kadr/, 'people'],
      [/neon|led|oświetl|podświetl|regał|funkcjonaln/, 'bolt'],
      [/3d|wizualiz|projekt|moduł|mds/, 'cube'],
      [/branding|dekorac|aranżac|motyw|personaliz|wygląd/, 'palette'],
      [/koncep|pomysł|moodboard|brief|tematycz|kreatyw|założen/, 'bulb'],
      [/bram|instalacj|scenograf/, 'gate'],
      [/barmań|bar[oóyi]|stacje/, 'glass'],
      [/elastycz|układ|kształt|dopasow|konfigur/, 'layout'],
      [/szybk|ciągłość|demontaż/, 'clock'],
      [/montaż|wykonan|ręcznie|warsztat|serwis|sprzęt/, 'tools'],
      [/unikat|jakość|premium|efekt|spójn|precyz|porządek/, 'star'],
      [/pakowan|worki|przechowy/, 'box'],
      [/chill|vip|backstage|meble/, 'sofa'],
      [/plan|rysunk|układ|kształt|projekt/, 'ruler'],
      [/konfigur|stref|moduł|skal|warstw|elastycz/, 'layers'],
      [/polsk|teren|lokal|miejsc/, 'pin']
    ];
    const DEPT_ICON_FALLBACK = ['check', 'star', 'layers', 'clock', 'layout', 'pin', 'ruler', 'bulb'];
    // Ikona bez powtórzeń w obrębie jednej sekcji: pierwsza pasująca, której jeszcze nie użyto
    function deptIconPick(text, used) {
      const t = (text || '').toLowerCase();
      const cands = DEPT_ICON_RULES.filter(([re]) => re.test(t)).map(([, n]) => n);
      const name = cands.find(n => !used.has(n)) || DEPT_ICON_FALLBACK.find(n => !used.has(n)) || cands[0] || 'check';
      used.add(name);
      return name;
    }
    // Każdy dział ma własne piktogramy przypisane do pozycji (kolejność: korzyści, usługi, jak działamy)
    const DEPT_ICON_PREFIX = { 'fabryka-lodu': 'fl', art: 'art', bar: 'bar', produkcja: 'prod', logistyka: 'log', namioty: 'tent' };
    function deptIconKey(dept, sect, i, text, used) {
      const pre = dept && DEPT_ICON_PREFIX[dept.id];
      if (pre) {
        const k = pre + '-' + ({ ben: 'B', srv: 'S', flow: 'W' })[sect] + (i + 1);
        if (DEPT_ICONS[k]) return k;
      }
      return deptIconPick(text, used);
    }
    function deptIconFor(text, fallbackIdx) {
      const t = (text || '').toLowerCase();
      for (const [re, name] of DEPT_ICON_RULES) if (re.test(t)) return name;
      const keys = Object.keys(DEPT_ICONS);
      return keys[(fallbackIdx || 0) % keys.length];
    }
    function deptIconSvg(name) {
      const own = /^(fl|art|bar|prod|log|tent)-[BSW]\d+$/.test(name); // nowe piktogramy: gotowe nachylenie, bez odbicia
      let inner = DEPT_ICONS[name];
      if (!own && name !== 'ice') inner = inner.replace(/<circle cx="(7\.5|10\.5|15)"/g, '<circle fill="url(#dept-ico-grad)" stroke="none" cx="$1"').replace(/<g transform="(matrix\([^)]*\))"/g, '<g transform="$1 translate(24 0) scale(-1 1)"');
      return '<svg class="dept-ico" viewBox="' + (own ? '-2 -2 28 28' : '0 0 24 24') + '" fill="none" stroke="url(#dept-ico-grad)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g' + (own || name === 'ice' ? '' : ' transform="translate(24 0) scale(-1 1)"') + '>' + inner + '</g></svg>';
    }
    // Wskaźnik skali w motywie linii ArtBar: podstawa + 4 rosnące słupki, podświetlone wg poziomu
    function deptLevelSvg(lit) {
      const h = [9, 17, 25, 33];
      let bars = '';
      h.forEach((v, k) => {
        const x = 46 + k * 12;
        bars += `<line x1="${x}" y1="${36 - v}" x2="${x}" y2="36" class="${k < lit ? 'on' : 'off'}"/>`;
      });
      return `<svg class="dept-level" viewBox="0 0 86 38" fill="none" aria-hidden="true" focusable="false"><line x1="0" y1="36.5" x2="86" y2="36.5" class="base"/>${bars}</svg>`;
    }
    function decorateDeptIcons(dept, idx) {
      if (!document.getElementById('dept-ico-defs')) {
        document.body.insertAdjacentHTML('beforeend', '<svg id="dept-ico-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="dept-ico-grad" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22"><stop offset="0" stop-color="#facb7d"/><stop offset="1" stop-color="#facb7d"/></linearGradient></defs></svg>');
      }
      const pad = (n) => String(n).padStart(2, '0');
      // Plansza z piktogramem działu: opis jak na rysunku technicznym
      if (modalBackdrop && dept) modalBackdrop.dataset.dept = dept.id;
      const wrap = document.getElementById('modal-icon-wrap');
      if (wrap) wrap.removeAttribute('data-caption');
      const usedSrv = new Set(), usedBen = new Set(), usedFlow = new Set();
      document.querySelectorAll('#modal-services-list .dept-service-item').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
        el.insertAdjacentHTML('afterbegin', '<span class="dept-ico-wrap dept-ico-srv">' + deptIconSvg(deptIconKey(dept, 'srv', i, el.textContent, usedSrv)) + '</span>');
      });
      document.querySelectorAll('#modal-benefits-list .dept-benefit-card').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
        const h = el.querySelector('.dept-benefit-header');
        el.insertAdjacentHTML('afterbegin', `<span class="dept-cell-index">${pad(i + 1)}</span>`);
        if (h) h.insertAdjacentHTML('beforebegin', '<span class="dept-ico-wrap dept-ico-ben">' + deptIconSvg(deptIconKey(dept, 'ben', i, h.textContent, usedBen)) + '</span>');
      });
      const scaleCards = document.querySelectorAll('#modal-scale-list .dept-scale-card');
      scaleCards.forEach((el, i) => {
        if (el.querySelector('.dept-orn')) return;
        const t = el.querySelector('.dept-scale-title');
        if (t && !el.querySelector('.dept-orn')) t.insertAdjacentHTML('afterend', '<span class="dept-orn" aria-hidden="true"></span>');
      });
      const gal = document.getElementById('modal-gallery');
      if (gal) gal.style.setProperty('--dept-photos', Math.min(3, gal.children.length || 1));
      const flow = document.getElementById('modal-workflow-list');
      if (flow) flow.style.setProperty('--dept-steps', flow.children.length || 1);
      document.querySelectorAll('#modal-workflow-list .dept-workflow-card').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
        const body = el.firstElementChild || el;
        body.insertAdjacentHTML('afterbegin', '<span class="dept-flow-node">' + deptIconSvg(deptIconKey(dept, 'flow', i, el.textContent, usedFlow)) + '</span>');
      });
    }

    // ══════════════════════════════════════════════════════════════
    // RUCH OKNA DZIAŁU (Struq, język „cut”): kreska rysuje, maska tnie, bez zanikania.
    // Świeża kreska jest pomarańczowa i stygnie do złota. Przy ograniczeniu animacji nic się nie dzieje.
    // ══════════════════════════════════════════════════════════════
    const DEPT_EASE = 'cubic-bezier(.7,0,.2,1)';
    let deptMotionIO = null;
    let deptFlowRaf = 0;

    function deptMotionOn() { return !reducedMotion.matches; }

    // Rysuje każdą linię SVG po kolei (stroke-dashoffset na pathLength = 1), potem kreska stygnie do złota.
    function deptDraw(svg, opts = {}) {
      if (!svg || !deptMotionOn()) return;
      const els = [...svg.querySelectorAll('path, line, polyline, polygon, rect, circle, ellipse')];
      if (!els.length) return;
      const total = opts.total || 900, dur = opts.dur || 420, delay = opts.delay || 0;
      const step = els.length > 1 ? Math.max(0, (total - dur) / (els.length - 1)) : 0;
      svg.classList.add('is-drawing');
      els.forEach((el, i) => {
        el.setAttribute('pathLength', '1');
        el.style.strokeDasharray = '1';
        el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
          { duration: dur, delay: delay + i * step, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
        el.style.strokeDashoffset = '';
      });
      clearTimeout(svg._deptCool);
      svg._deptCool = setTimeout(() => {
        svg.classList.remove('is-drawing');
        els.forEach((el) => { el.style.strokeDasharray = ''; el.removeAttribute('pathLength'); });
      }, delay + total + 80);
    }

    // Uruchamia ponownie animację CSS na elemencie (przy przełączeniu działu).
    function deptReplay(el, cls) {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }

    // Przygotowanie: klasy stanów początkowych i obserwator wejścia w widok. Wywoływane po wyrenderowaniu działu.
    function deptMotionPrepare() {
      const bd = modalBackdrop;
      if (!bd) return;
      bd.classList.toggle('motion-on', deptMotionOn());
      if (deptMotionIO) deptMotionIO.disconnect();
      const flow = document.getElementById('modal-workflow-list');
      if (flow && !flow.querySelector('.dept-flow-progress')) flow.insertAdjacentHTML('afterbegin', '<span class="dept-flow-progress" aria-hidden="true"></span>');
      if (!deptMotionOn()) { deptFlowUpdate(true); return; }
      // Stan początkowy otwarcia ustawiany od razu, w tej samej chwili co nowa treść (bez mignięcia przed animacją)
      ['modal-title', 'modal-subtitle'].forEach((id) => { const el = document.getElementById(id); if (el) { el.classList.remove('cut-now'); el.classList.add('cut-wait'); } });
      const hdr = document.getElementById('dept-modal-header');
      if (hdr) { hdr.classList.remove('drawing'); hdr.classList.add('pre'); }
      const lead = document.getElementById('modal-lead');
      if (lead) { lead.classList.remove('fade-now'); lead.classList.add('fade-wait'); }
      const plate = document.getElementById('modal-icon-wrap');
      if (plate) {
        plate.classList.remove('drawing'); plate.classList.add('pre');
        const psvg = plate.querySelector('svg');
        if (psvg) {
          psvg.classList.add('is-drawing');
          psvg.querySelectorAll('path, line, polyline, polygon, rect, circle, ellipse').forEach((el) => {
            el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; el.style.strokeDashoffset = '1';
          });
        }
      }
      const targets = [];
      bd.querySelectorAll('.dept-section-title').forEach((el) => { el.classList.add('rv-cut'); targets.push(el); });
      bd.querySelectorAll('#modal-benefits-list > .dept-benefit-card, #modal-scale-list > .dept-scale-card, #modal-gallery > *').forEach((el) => targets.push(el));
      bd.querySelectorAll('#modal-services-list > .dept-service-item').forEach((el, i) => { el.classList.add('rv-cut'); el.style.setProperty('--d', `${(i % 3) * 60 + Math.floor(i / 3) * 40}ms`); targets.push(el); });
      bd.querySelectorAll('#modal-scale-list .dept-level .on').forEach((el, i) => el.style.setProperty('--i', i % 4));
      const footer = document.getElementById('dept-modal-footer');
      if (footer) targets.push(footer);
      targets.forEach((el) => el.classList.remove('in'));
      // Element przycięty maską do zera jest dla obserwatora niewidoczny, więc obserwujemy rodzica (sekcję, listę).
      const groups = new Map();
      targets.forEach((el) => {
        const clipped = el.classList.contains('rv-cut') || el.parentElement?.id === 'modal-gallery';
        const key = clipped ? el.parentElement : el;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(el);
      });
      deptMotionIO = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          deptMotionIO.unobserve(e.target);
          (groups.get(e.target) || []).forEach((el) => {
            el.classList.add('in');
            const ico = el.querySelector(':scope .dept-ico');
            if (ico && (el.classList.contains('dept-benefit-card') || el.classList.contains('dept-service-item'))) {
              deptDraw(ico, { total: 650, dur: 380, delay: (parseInt(getComputedStyle(el).getPropertyValue('--d')) || 0) + 120 });
            }
          });
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      groups.forEach((_, key) => deptMotionIO.observe(key));
      deptFlowUpdate();
    }

    // Start po pokazaniu okna (także przy przełączeniu działu z paska): cięcie tytułu, kreślenie planszy.
    function deptMotionStart() {
      if (!deptMotionOn()) return;
      ['modal-title', 'modal-subtitle'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) { el.style.setProperty('--d', `${i * 90}ms`); deptReplay(el, 'cut-now'); el.classList.remove('cut-wait'); }
      });
      const leadEl = document.getElementById('modal-lead');
      if (leadEl) { deptReplay(leadEl, 'fade-now'); leadEl.classList.remove('fade-wait'); }
      const hdrEl = document.getElementById('dept-modal-header');
      deptReplay(hdrEl, 'drawing'); hdrEl?.classList.remove('pre');
      const wrap = document.getElementById('modal-icon-wrap');
      if (wrap && !wrap.classList.contains('hidden') && wrap.offsetParent) {
        deptReplay(wrap, 'drawing'); wrap.classList.remove('pre');
        deptDraw(wrap.querySelector('svg'), { total: 1150, dur: 520, delay: 180 });
      } else if (wrap) {
        wrap.classList.remove('pre');
        const psvg = wrap.querySelector('svg');
        if (psvg) {
          psvg.classList.remove('is-drawing');
          psvg.querySelectorAll('[pathLength]').forEach((el) => { el.removeAttribute('pathLength'); el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; });
        }
      }
      document.querySelectorAll('#modal-workflow-list .dept-flow-node .dept-ico').forEach((svg) => svg.classList.remove('is-drawing'));
    }

    // Proces: kreska prowadzona przez węzły w rytm przewijania; węzeł zapala się, gdy kreska do niego dojdzie.
    function deptFlowUpdate(all) {
      const list = document.getElementById('modal-workflow-list');
      if (!list || !list.offsetParent) return;
      const bar = list.querySelector('.dept-flow-progress');
      const nodes = [...list.querySelectorAll('.dept-workflow-card')];
      const vertical = getComputedStyle(list).gridTemplateColumns.split(' ').length < 2;
      let p = 1;
      if (!all && deptMotionOn()) {
        const r = list.getBoundingClientRect(), vh = window.innerHeight;
        p = vertical ? (vh * 0.62 - r.top) / Math.max(1, r.height - vh * 0.1) : (vh * 0.86 - r.top) / (vh * 0.42);
        p = Math.min(1, Math.max(0, p));
        const bd = modalBackdrop;
        if (bd && bd.scrollTop + bd.clientHeight >= bd.scrollHeight - 4 && r.top < vh) p = 1;
      }
      if (bar) bar.style.setProperty('--p', p.toFixed(4));
      nodes.forEach((n, i) => {
        const lit = p >= (nodes.length > 1 ? i / (nodes.length - 1) : 0) - 0.001;
        if (lit && !n.classList.contains('lit')) {
          n.classList.add('lit');
          deptDraw(n.querySelector('.dept-ico'), { total: 520, dur: 320 });
        } else if (!lit) n.classList.remove('lit');
      });
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener('scroll', () => {
        if (deptFlowRaf) return;
        deptFlowRaf = requestAnimationFrame(() => { deptFlowRaf = 0; deptFlowUpdate(); });
      }, { passive: true });
      window.addEventListener('resize', () => deptFlowUpdate());
    }

    let deptOpener;
    let deptOpenTimeout;
    keepDialogFocus(modalBackdrop);

    function openDeptModal(idx, opener) {
      if (opener) deptOpener = opener;
      const isOpening = modalBackdrop.classList.contains('is-hidden');
      clearTimeout(deptOpenTimeout);
      currentOpenDeptIdx = idx;
      const dept = DEPARTMENTS[idx];

      // Blokada przewijania strony w tle, dopóki otwarty jest podgląd działu
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      const focusWasInTopbar = document.getElementById('dept-modal-piktogramy-bar').contains(document.activeElement);
      renderDeptTopbarNav(idx);
      if (modalBackdrop) {
        modalBackdrop.classList.toggle('is-namioty', dept.id === 'namioty');
        modalBackdrop.classList.toggle('is-produkcja', dept.id === 'produkcja');
      }
      if (modalIconWrap) modalIconWrap.innerHTML = dept.iconSvg;
      if (modalHeaderIcon) modalHeaderIcon.innerHTML = dept.iconSvg;
      if (modalBadge) modalBadge.textContent = dept.badge;
      modalTitle.textContent = dept.title;
      modalSubtitle.innerHTML = fixPolishOrphans(sc(dept.modalSubtitle || dept.subtitle));
      modalLead.innerHTML = fixPolishOrphans(dept.lead);
      const leadTitleEl = document.getElementById('modal-lead-title');
      if (leadTitleEl) {
        if (dept.leadTitle === '') {
          leadTitleEl.style.display = 'none';
          leadTitleEl.textContent = '';
        } else {
          leadTitleEl.style.display = '';
          leadTitleEl.textContent = sc(dept.leadTitle || 'Filozofia i Zakres Operacyjny');
        }
      }

      // Sekcja: Co Zyskujesz Jako Organizator (jeśli zdefiniowana w dziale)
      const benefitsSec = document.getElementById('modal-benefits-section');
      const benefitsList = document.getElementById('modal-benefits-list');
      const benefitsTitle = document.getElementById('modal-benefits-title');
      if (dept.benefits && dept.benefits.length > 0) {
        if (benefitsTitle && dept.benefitsTitle) benefitsTitle.textContent = sc(dept.benefitsTitle);
        if (benefitsList) {
          benefitsList.className = dept.benefits.length === 6
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6';
          benefitsList.innerHTML = dept.benefits.map((b) => dept.lineFrames ? `
            <div class="dept-benefit-card dept-frame-card group/benefit relative flex flex-col justify-between">
              <div class="dept-frame-body-benefit flex-1 flex flex-col justify-start">
                <div class="dept-benefit-header flex items-center gap-2.5 mb-2">
                  <span class="dept-benefit-dot bg-[#FACB7D] shrink-0 transition-transform duration-300"></span>
                  <h4 class="dept-benefit-title font-bold text-white tracking-wide group-hover/benefit:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                    ${b.title}
                  </h4>
                </div>
                <p class="dept-benefit-desc text-[#f5efe6]/80 font-light">
                  ${fixPolishOrphans(b.desc)}
                </p>
              </div>
              ${artbarLineFrame('bottom', 0.6)}
            </div>
          ` : `
            <div class="dept-benefit-card group/benefit bg-white/[0.03] border border-white/10 hover:border-[#FACB7D]/50 hover:bg-white/[0.05] transition-all duration-300 flex flex-col justify-start">
              <div class="dept-benefit-header flex items-center gap-2.5">
                <span class="dept-benefit-dot bg-[#FACB7D] shrink-0 transition-transform duration-300"></span>
                <h4 class="dept-benefit-title font-bold text-white tracking-wide group-hover/benefit:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                  ${b.title}
                </h4>
              </div>
              <p class="dept-benefit-desc text-[#f5efe6]/80 font-light">
                ${fixPolishOrphans(b.desc)}
              </p>
            </div>
          `).join('');
        }
        if (benefitsSec) benefitsSec.classList.remove('hidden');
      } else {
        if (benefitsSec) benefitsSec.classList.add('hidden');
        if (benefitsList) benefitsList.innerHTML = '';
      }

      // Obsługa grafiki 3D Hero bez ramki (Monumentalna, po lewej stronie, wtapiająca się w tło - Obraz lub Loop Wideo)
      const heroCol = document.getElementById('modal-hero-card-col');
      const contentCol = document.getElementById('modal-content-col');
      const heroImg = document.getElementById('modal-hero-img');
      const heroVideo = document.getElementById('modal-hero-video');

      const hasHeroVideo = Boolean(dept.heroGraphic && (dept.heroGraphic.video || dept.heroGraphic.videoWebm));
      const hasHeroGraphic = Boolean(dept.heroGraphic && (dept.heroGraphic.src || hasHeroVideo));

      if (hasHeroGraphic && heroCol && contentCol) {
        if (hasHeroVideo && heroVideo) {
          if (heroImg) heroImg.classList.add('hidden');
          heroVideo.classList.remove('hidden');
          if (dept.heroGraphic.src) heroVideo.poster = dept.heroGraphic.src;
          heroVideo.innerHTML = `
            ${dept.heroGraphic.videoWebm ? `<source src="${dept.heroGraphic.videoWebm}" type="video/webm">` : ''}
            ${dept.heroGraphic.video ? `<source src="${dept.heroGraphic.video}" type="video/mp4">` : ''}
          `;
          heroVideo.load();
          heroVideo.play().catch(() => {});
        } else if (heroImg) {
          if (heroVideo) {
            heroVideo.classList.add('hidden');
            try { heroVideo.pause(); heroVideo.src = ''; } catch(e) {}
          }
          heroImg.classList.remove('hidden');
          heroImg.src = dept.heroGraphic.src;
        }
        heroCol.classList.remove('hidden');
        heroCol.className = 'lg:col-span-5 order-2 lg:order-1 relative pointer-events-none select-none flex flex-col justify-start z-0';
        contentCol.className = 'lg:col-span-7 order-1 lg:order-2 relative z-10 space-y-12 sm:space-y-16 lg:-ml-6 xl:-ml-12 2xl:-ml-16';
        modalServicesList.className = 'grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-14 gap-y-6 sm:gap-y-8';
      } else if (heroCol && contentCol) {
        if (heroVideo) {
          try { heroVideo.pause(); heroVideo.src = ''; } catch(e) {}
          heroVideo.classList.add('hidden');
        }
        if (heroImg) heroImg.classList.add('hidden');
        heroCol.classList.add('hidden');
        const namiotCol = document.getElementById('dept-namiot-3d-col');
        const namiotGap = document.getElementById('namiot-spatial-gap');
        const namiotMCol = document.getElementById('dept-namiot-m-3d-col');
        const namiotMGap = document.getElementById('namiot-m-spatial-gap');
        if (dept.id === 'namioty') {
          contentCol.className = 'lg:col-span-12 relative z-10 w-full space-y-4 sm:space-y-6';
          if (namiotGap) namiotGap.classList.remove('hidden');
          if (namiotMGap) namiotMGap.classList.remove('hidden');
        } else {
          if (namiotGap) namiotGap.classList.add('hidden');
          if (namiotMGap) namiotMGap.classList.add('hidden');
          contentCol.className = 'lg:col-span-12 relative z-10 space-y-12 sm:space-y-16';
          if (namiotCol) namiotCol.classList.add('hidden');
          if (namiotMCol) namiotMCol.classList.add('hidden');
        }
        modalServicesList.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-14 gap-y-6 sm:gap-y-8';
      }

      // Usługi: wyjustowana do lewej elegancka lista punktowana ze złotym kwadracikiem - lekkie wyróżnienie wytłuszczeń
      modalServicesList.innerHTML = dept.services.map((srv) => {
        const fullText = fixPolishOrphans(sc(srv.replace(/<br\s*\/?>/gi, ' ')));
        const hasStrong = fullText.includes('<strong>');

        return `
          <div class="dept-service-item group/srv flex items-start text-left py-1 rounded transition-all duration-200 hover:translate-x-1">
            <span class="dept-service-square bg-[#FACB7D] shrink-0 mt-[6px] inline-block transition-all duration-300"></span>
            <div class="flex-1 min-w-0 text-left" style="font-family: 'Montserrat', sans-serif;">
              <span class="dept-service-text ${hasStrong ? 'font-normal text-white/80' : 'font-semibold text-white'} block group-hover/srv:text-[#FACB7D] transition-colors duration-200">${fullText}</span>
            </div>
          </div>
        `;
      }).join('');

      // Sekcja: Skala Realizacji (jeśli zdefiniowana w dziale)
      const scaleSec = document.getElementById('modal-scale-section');
      const scaleList = document.getElementById('modal-scale-list');
      const scaleTitle = document.getElementById('modal-scale-title');
      if (dept.scale && dept.scale.length > 0) {
        if (scaleTitle && dept.scaleTitle) scaleTitle.textContent = sc(dept.scaleTitle);
        if (scaleList) {
          scaleList.innerHTML = dept.scale.map((s) => dept.lineFrames ? `
            <div class="dept-scale-card dept-frame-card group/scale relative flex flex-col justify-between">
              <div class="dept-frame-body-scale flex-1 relative">
                ${s.badge ? `<div class="dept-scale-badge inline-flex items-center rounded-full font-mono font-bold text-[#FACB7D] bg-[#FACB7D]/10 border border-[#FACB7D]/30">${s.badge}</div>` : ''}
                <h4 class="dept-scale-title relative flex items-center gap-2.5 font-bold text-white group-hover/scale:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                  <span class="dept-scale-dot bg-[#FACB7D] shrink-0 inline-block transition-all duration-300"></span>
                  <span>${sc(s.title)}</span>
                </h4>
                ${s.subtitle ? `<div class="text-[#FACB7D] font-medium text-sm sm:text-base tracking-wide mb-2">${s.subtitle}</div>` : ''}
                <p class="dept-scale-desc relative text-[#f5efe6]/80 font-light">
                  ${fixPolishOrphans(s.desc)}
                </p>
              </div>
              ${artbarLineFrame('bottom', 1)}
            </div>
          ` : `
            <div class="dept-scale-card group/scale relative bg-gradient-to-b from-white/[0.05] via-[#0a0a0a]/90 to-black/95 border border-white/10 hover:border-[#FACB7D]/60 transition-all duration-300 flex flex-col justify-between">
              <div>
                ${s.badge ? `<div class="dept-scale-badge inline-flex items-center rounded-full font-mono font-bold text-[#FACB7D] bg-[#FACB7D]/10 border border-[#FACB7D]/30">
                  ${s.badge}
                </div>` : ''}
                <h4 class="dept-scale-title flex items-center gap-2.5 font-bold text-white group-hover/scale:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                  <span class="dept-scale-dot bg-[#FACB7D] shrink-0 inline-block transition-all duration-300"></span>
                  <span>${sc(s.title)}</span>
                </h4>
                <p class="dept-scale-desc text-[#f5efe6]/80 font-light">
                  ${fixPolishOrphans(s.desc)}
                </p>
              </div>
            </div>
          `).join('');
        }
        if (scaleSec) scaleSec.classList.remove('hidden');
      } else {
        if (scaleSec) scaleSec.classList.add('hidden');
        if (scaleList) scaleList.innerHTML = '';
      }

      // Sekcja: Jak Działamy (jeśli zdefiniowana w dziale)
      const workflowSec = document.getElementById('modal-workflow-section');
      const workflowList = document.getElementById('modal-workflow-list');
      const workflowTitle = document.getElementById('modal-workflow-title');
      if (dept.workflow && dept.workflow.length > 0) {
        if (workflowTitle && dept.workflowTitle) workflowTitle.textContent = sc(dept.workflowTitle);
        if (workflowList) {
          workflowList.innerHTML = dept.workflow.map((step, i) => dept.lineFrames ? `
            <div class="dept-workflow-card dept-frame-card group/step relative flex flex-col justify-between">
              <div class="dept-frame-body-workflow flex-1">
                <div class="dept-workflow-header flex items-center gap-2.5">
                  <span class="dept-workflow-square bg-[#FACB7D] shrink-0 inline-block transition-all duration-300"></span>
                  <span class="dept-workflow-tag font-mono font-black text-[#FACB7D]">0${i + 1}</span>
                </div>
                <p class="dept-workflow-title font-bold text-white group-hover/step:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                  ${fixPolishOrphans(sc(step))}
                </p>
              </div>
              ${artbarLineFrame('bottom', 0.6)}
            </div>
          ` : `
            <div class="dept-workflow-card group/step relative bg-white/[0.03] border border-white/10 hover:border-[#FACB7D]/50 hover:bg-white/[0.05] transition-all duration-300 flex flex-col justify-between">
              <div class="dept-workflow-header flex items-center gap-2.5">
                <span class="dept-workflow-square bg-[#FACB7D] shrink-0 inline-block transition-all duration-300"></span>
                <span class="dept-workflow-tag font-mono font-black text-[#FACB7D]">0${i + 1}</span>
              </div>
              <p class="dept-workflow-title font-bold text-white group-hover/step:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                ${fixPolishOrphans(sc(step))}
              </p>
            </div>
          `).join('');
        }
        if (workflowSec) workflowSec.classList.remove('hidden');
      } else {
        if (workflowSec) workflowSec.classList.add('hidden');
        if (workflowList) workflowList.innerHTML = '';
      }

      // Sekcja: Kadra Zarządzająca (jeśli zdefiniowana w dziale)
      const teamSec = document.getElementById('modal-team-section');
      const teamList = document.getElementById('modal-team-list');
      const teamTitle = document.getElementById('modal-team-title');
      if (dept.team && dept.team.length > 0) {
        if (teamTitle && dept.teamTitle) teamTitle.textContent = sc(dept.teamTitle);
        if (teamList) {
          teamList.innerHTML = dept.team.map((m) => dept.lineFrames ? `
            <div class="dept-team-card dept-frame-card group/team relative flex flex-col justify-between">
              <div class="dept-frame-body-team flex-1 relative">
                <div class="flex flex-col sm:flex-row gap-5 items-start">
                  <div class="w-24 h-32 sm:w-28 sm:h-36 shrink-0 rounded-lg overflow-hidden border border-[#FACB7D]/45 group-hover/team:border-[#FACB7D]/70 relative bg-[#1a140b] transition-all duration-500">
                    <!-- Złote tło bez cieni na zdjęciu (takie samo jak w sekcji O nas) -->
                    <div class="absolute inset-0 bg-gradient-to-b from-[#FACB7D]/45 via-[#E5B869]/30 to-[#FACB7D]/25 pointer-events-none"></div>
                    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(250,203,125,0.4)_0%,rgba(197,155,75,0.2)_60%,transparent_100%)] pointer-events-none"></div>
                    <!-- Portret -->
                    <img src="${m.photo}" alt="${m.name}" class="relative z-10 w-full h-full object-cover object-top filter brightness-100 transition-transform duration-500">
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="w-2 h-2 bg-[#FACB7D] shrink-0 inline-block"></span>
                      <h4 class="font-serif-luxury font-bold text-lg sm:text-xl text-white group-hover/team:text-[#FACB7D] transition-colors">${m.name}</h4>
                    </div>
                    <div class="text-xs text-[#FACB7D] font-mono mb-3">${m.role}</div>
                    <p class="text-xs sm:text-sm text-[#f5efe6]/80 font-light leading-relaxed">${fixPolishOrphans(m.desc)}</p>
                  </div>
                </div>
              </div>
              ${m.quote ? `
                <div class="mt-3 sm:mt-4 pb-1 text-sm sm:text-base text-[#FACB7D] font-serif-luxury italic leading-snug sm:leading-relaxed text-right pr-[78px] pl-3" style="padding-right: 78px;">
                  „${fixPolishOrphans(m.quote)}”
                </div>
              ` : ''}
              ${artbarLineFrame('bottom', 1)}
            </div>
          ` : `
            <div class="dept-team-card group/team relative bg-white/[0.03] border border-white/10 hover:border-[#FACB7D]/50 hover:bg-white/[0.05] transition-all duration-300 p-6 sm:p-7 rounded-xl flex flex-col justify-between">
              <div>
                <div class="flex flex-col sm:flex-row gap-5 items-start">
                  <div class="w-24 h-32 sm:w-28 sm:h-36 shrink-0 rounded-lg overflow-hidden border border-[#FACB7D]/45 group-hover/team:border-[#FACB7D]/70 relative bg-[#1a140b] transition-all duration-500">
                    <!-- Złote tło bez cieni na zdjęciu (takie samo jak w sekcji O nas) -->
                    <div class="absolute inset-0 bg-gradient-to-b from-[#FACB7D]/45 via-[#E5B869]/30 to-[#FACB7D]/25 pointer-events-none"></div>
                    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(250,203,125,0.4)_0%,rgba(197,155,75,0.2)_60%,transparent_100%)] pointer-events-none"></div>
                    <!-- Portret -->
                    <img src="${m.photo}" alt="${m.name}" class="relative z-10 w-full h-full object-cover object-top filter brightness-100 transition-transform duration-500">
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="w-2 h-2 bg-[#FACB7D] shrink-0 inline-block"></span>
                      <h4 class="font-serif-luxury font-bold text-lg sm:text-xl text-white group-hover/team:text-[#FACB7D] transition-colors">${m.name}</h4>
                    </div>
                    <div class="text-xs text-[#FACB7D] font-mono mb-3">${m.role}</div>
                    <p class="text-xs sm:text-sm text-[#f5efe6]/80 font-light leading-relaxed">${fixPolishOrphans(m.desc)}</p>
                  </div>
                </div>
              </div>
              ${m.quote ? `
                <div class="mt-4 text-sm sm:text-base text-[#FACB7D] font-serif-luxury italic leading-relaxed text-right">
                  „${fixPolishOrphans(m.quote)}”
                </div>
              ` : ''}
            </div>
          `).join('');
        }
        if (teamSec) teamSec.classList.remove('hidden');
      } else {
        if (teamSec) teamSec.classList.add('hidden');
        if (teamList) teamList.innerHTML = '';
      }

      // Obsługa przycisków w dolnej belce modalnej
      const primaryCta = document.getElementById('modal-footer-cta-primary');
      const secondaryCta = document.getElementById('modal-footer-cta-secondary');
      if (dept.id === 'bar') {
        if (primaryCta) {
          primaryCta.textContent = 'Zaprojektuj Strefę Barową';
          primaryCta.href = 'konfigurator.html';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Pobierz Ofertę PDF';
          secondaryCta.href = 'assets/pdf/artbar_solution_oferta_v5_compr.pdf';
          secondaryCta.target = '_blank';
        }
      } else if (dept.id === 'art') {
        if (primaryCta) {
          primaryCta.textContent = 'Zaplanujmy oprawę Twojego eventu';
          primaryCta.href = '#kontakt';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Zobacz galerię realizacji';
          secondaryCta.href = 'realizacje/';
          secondaryCta.target = '_self';
        }
      } else if (dept.id === 'produkcja') {
        if (primaryCta) {
          primaryCta.textContent = 'Zaplanujmy Twój event';
          primaryCta.href = '#kontakt';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Pobierz Ofertę PDF';
          secondaryCta.href = 'assets/pdf/artbar_solution_oferta_v5_compr.pdf';
          secondaryCta.target = '_blank';
        }
      } else if (dept.id === 'logistyka') {
        if (primaryCta) {
          primaryCta.textContent = 'Zapytaj o logistykę';
          primaryCta.href = '#kontakt';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Zobacz ofertę kompleksową';
          secondaryCta.href = 'assets/pdf/artbar_solution_oferta_v5_compr.pdf';
          secondaryCta.target = '_blank';
        }
      } else if (dept.id === 'namioty') {
        if (primaryCta) {
          primaryCta.textContent = 'Zapytaj o namioty';
          primaryCta.href = '#kontakt';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Pobierz Ofertę PDF';
          secondaryCta.href = 'assets/pdf/artbar_solution_oferta_v5_compr.pdf';
          secondaryCta.target = '_blank';
        }
      } else if (dept.id === 'fabryka-lodu') {
        if (primaryCta) {
          primaryCta.textContent = 'Zamów lód';
          primaryCta.href = '#kontakt';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Zapytaj o dostawy stałe';
          secondaryCta.href = '#kontakt';
          secondaryCta.target = '_self';
        }
      } else {
        if (primaryCta) {
          primaryCta.textContent = 'Konfigurator 3D';
          primaryCta.href = 'konfigurator.html';
          primaryCta.target = '_self';
        }
        if (secondaryCta) {
          secondaryCta.textContent = 'Zapytaj o Ofertę';
          secondaryCta.href = '#kontakt';
          secondaryCta.target = '_self';
        }
      }

      // Zdjęcia
      
      // Obsługa modułów 3D MDS dla podstrony BAR (jeden obok drugiego w rzędzie)
      const bar3dSec = document.getElementById('dept-bar-3d-section');
      const bar3dUnfoldMount = document.getElementById('dept-bar-unfold-3d-mount');
      const bar3dPresetsMount = document.getElementById('dept-bar-presets-3d-mount');

      if (dept.id === 'bar') {
        if (bar3dSec) bar3dSec.classList.remove('hidden');
        if (bar3dUnfoldMount) {
          import('../3d/mds-bar-viewer.js?v=nozoom').then(mod => {
            if (currentOpenDeptIdx === idx) {
              mod.mountMdsBarViewer(bar3dUnfoldMount);
            }
          }).catch(err => console.error('Blad montowania MDS Bar Viewer:', err));
        }
        if (bar3dPresetsMount) {
          import('../3d/bar-presets-viewer.js?v=clean2').then(mod => {
            if (currentOpenDeptIdx === idx) {
              mod.mountBarPresetsViewer(bar3dPresetsMount);
            }
          }).catch(err => console.error('Blad montowania Bar Presets Viewer:', err));
        }
      } else {
        if (bar3dSec) bar3dSec.classList.add('hidden');
        import('../3d/mds-bar-viewer.js?v=nozoom').then(m => m.destroyMdsBarViewer()).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=clean2').then(m => m.destroyBarPresetsViewer()).catch(() => {});
        if (bar3dUnfoldMount) bar3dUnfoldMount.innerHTML = '';
        if (bar3dPresetsMount) bar3dPresetsMount.innerHTML = '';
      }

      // Obsługa pełnoszerokościowego tła 3D Namiotu dla podstrony NAMIOTY
      const namiotCol = document.getElementById('dept-namiot-3d-col');
      const namiotBgMount = document.getElementById('dept-namiot-bg-mount');
      const namiotMCol = document.getElementById('dept-namiot-m-3d-col');
      const namiotMBgMount = document.getElementById('dept-namiot-m-bg-mount');

      if (dept.id === 'namioty') {
        if (namiotCol) namiotCol.classList.remove('hidden');
        if (namiotMCol) namiotMCol.classList.remove('hidden');
        if (namiotBgMount || namiotMBgMount) {
          import('../3d/namiot-viewer.js?v=bg_v17').then(mod => {
            if (currentOpenDeptIdx === idx) {
              if (namiotBgMount) mod.mountNamiotBackground(namiotBgMount, 'assets/3d/namiot.glb');
              if (namiotMBgMount) mod.mountNamiotBackground(namiotMBgMount, 'assets/3d/namiotM.glb');
            }
          }).catch(err => console.error('Blad montowania tła 3D Namiotu:', err));
        }
      } else {
        if (namiotCol) namiotCol.classList.add('hidden');
        if (namiotMCol) namiotMCol.classList.add('hidden');
        const namiotGap = document.getElementById('namiot-spatial-gap');
        if (namiotGap) namiotGap.classList.add('hidden');
        const namiotMGap = document.getElementById('namiot-m-spatial-gap');
        if (namiotMGap) namiotMGap.classList.add('hidden');
        import('../3d/namiot-viewer.js?v=bg_v17').then(m => m.destroyNamiotBackground()).catch(() => {});
        if (namiotBgMount) namiotBgMount.innerHTML = '';
        if (namiotMBgMount) namiotMBgMount.innerHTML = '';
      }

      // Obsługa pełnoszerokościowego tła 3D kostek lodu dla podstrony FABRYKA LODU
      const ice3dCol = document.getElementById('ice-3d-col');
      const ice3dBg = document.getElementById('ice-3d-bg');
      const ice3dMount = document.getElementById('ice-3d-mount');

      if (dept.id === 'fabryka-lodu') {
        if (modalIconWrap) modalIconWrap.classList.remove('hidden');
        if (modalHeaderIcon) modalHeaderIcon.classList.add('hidden');
        if (ice3dBg) ice3dBg.classList.remove('hidden');
        if (ice3dCol) ice3dCol.className = 'hidden lg:block lg:col-span-5 order-2';
        contentCol.className = 'lg:col-span-7 order-1 relative z-10 space-y-12 sm:space-y-16';
        modalServicesList.className = 'grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-6 sm:gap-y-8';
        if (ice3dMount) {
          sizeIceBackground();
          import('../3d/ice-cubes-viewer.js?v=4').then(mod => {
            if (currentOpenDeptIdx === idx) mod.mountIceCubes(ice3dMount);
          }).catch(err => console.error('Blad montowania 3D kostek lodu:', err));
        }
      } else {
        if (modalIconWrap && dept.id !== 'fabryka-lodu') modalIconWrap.classList.remove('hidden');
        if (modalHeaderIcon && dept.id !== 'fabryka-lodu') modalHeaderIcon.classList.remove('hidden');
        if (ice3dBg) ice3dBg.classList.add('hidden');
        if (ice3dCol) ice3dCol.className = 'hidden';
        import('../3d/ice-cubes-viewer.js?v=4').then(m => m.destroyIceCubes()).catch(() => {});
        if (ice3dMount) ice3dMount.innerHTML = '';
      }

      // Wideo działu
      const deptVideoSec = document.getElementById('modal-video-section');
      const deptVideo = document.getElementById('dept-modal-video');
      if (deptVideoSec && deptVideo) {
        try { deptVideo.pause(); } catch(e) {}
        if (dept.video && dept.video.src) {
          deptVideo.poster = dept.video.poster || '';
          deptVideo.src = dept.video.src;
          const cap = document.getElementById('dept-modal-video-caption');
          if (cap) cap.innerHTML = dept.video.caption || '';
          deptVideoSec.classList.remove('hidden');
        } else {
          deptVideo.removeAttribute('src');
          deptVideo.load();
          deptVideoSec.classList.add('hidden');
        }
      }

      // Działy bez zdjęć (photos: []) - ukrywamy całą sekcję galerii
      const gallerySection = document.getElementById('modal-gallery-section');
      const deptPhotos = Array.isArray(dept.photos) ? dept.photos : [];
      if (gallerySection) gallerySection.classList.toggle('hidden', deptPhotos.length === 0);
      modalGallery.innerHTML = deptPhotos.map(pUrl => `
        <div class="dept-gallery-card overflow-hidden border border-white/10 group relative">
          <img src="${pUrl}" alt="Realizacja" class="w-full h-full object-cover transition-transform duration-500 filter brightness-90">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      `).join('');

      // ══════════════════════════════════════════════════
      // FAZA 1: CINEMATIC ZOOM PORTAL TRANSITION
      // 1. Zniknięcie logotypu z manifestem w centrum (płynny fade + scale do środka)
      // 2. Mocniejszy, kinowy zoom kamery w tamto miejsce
      // ══════════════════════════════════════════════════
      isPortalTransitioning = true;
      targetCameraZoom = reducedMotion.matches ? 1 : (customCameraZoom || 1.85);
      targetMouseFactor = 0.15;
      if (nodesContainer) nodesContainer.style.pointerEvents = 'none';
      if (stageDimOverlay) stageDimOverlay.classList.add('is-active');
      if (centerHub) centerHub.classList.add('hub-vanished');

      decorateDeptIcons(dept, idx);
      deptMotionPrepare();

      // FAZA 2: Wyłonienie się pełnego ekranu po wygaśnięciu logotypu
      deptOpenTimeout = setTimeout(() => {
        modalBackdrop.scrollTop = 0;
        modalBackdrop.classList.remove('is-hidden');
        deptMotionStart();
        requestAnimationFrame(() => deptFlowUpdate());
        sizeIceBackground();
        window.dispatchEvent(new Event('resize'));
        if (opener || isOpening || focusWasInTopbar) {
          const target = (opener || isOpening) ? '#dept-modal-topbar-close-btn' : '.dept-topbar-item.tab-active';
          modalBackdrop.querySelector(target)?.focus({ preventScroll: true });
        }
      }, reducedMotion.matches ? 0 : 200);
    }

    function closeDeptModal() {
      try { const dv = document.getElementById('dept-modal-video'); if (dv) dv.pause(); } catch(e) {}
      if (!modalBackdrop) return;
      if (modalBackdrop.classList.contains('is-hidden') && !deptOpenTimeout) return;
      clearTimeout(deptOpenTimeout);
      deptOpenTimeout = undefined;
      if (modalBackdrop) modalBackdrop.classList.remove('is-namioty');
      const benefitsSec = document.getElementById('modal-benefits-section');
      const scaleSec = document.getElementById('modal-scale-section');
      const workflowSec = document.getElementById('modal-workflow-section');
      const teamSec = document.getElementById('modal-team-section');
      if (benefitsSec) benefitsSec.classList.add('hidden');
      if (scaleSec) scaleSec.classList.add('hidden');
      if (workflowSec) workflowSec.classList.add('hidden');
      if (teamSec) teamSec.classList.add('hidden');

      const ice3dBg = document.getElementById('ice-3d-bg');
      if (ice3dBg) ice3dBg.classList.add('hidden');
      const ice3dCol = document.getElementById('ice-3d-col');
      if (ice3dCol) ice3dCol.className = 'hidden';
      import('../3d/ice-cubes-viewer.js?v=4').then(m => m.destroyIceCubes()).catch(() => {});
      const ice3dMount = document.getElementById('ice-3d-mount');
      if (ice3dMount) ice3dMount.innerHTML = '';

      const bar3dSec = document.getElementById('dept-bar-3d-section');
      if (bar3dSec) bar3dSec.classList.add('hidden');
      import('../3d/mds-bar-viewer.js?v=nozoom').then(m => m.destroyMdsBarViewer()).catch(() => {});
      import('../3d/bar-presets-viewer.js?v=clean2').then(m => m.destroyBarPresetsViewer()).catch(() => {});
      const bar3dUnfoldMount = document.getElementById('dept-bar-unfold-3d-mount');
      const bar3dPresetsMount = document.getElementById('dept-bar-presets-3d-mount');
      if (bar3dUnfoldMount) bar3dUnfoldMount.innerHTML = '';
      if (bar3dPresetsMount) bar3dPresetsMount.innerHTML = '';

      const namiotCol = document.getElementById('dept-namiot-3d-col');
      if (namiotCol) namiotCol.classList.add('hidden');
      const namiotGap = document.getElementById('namiot-spatial-gap');
      if (namiotGap) namiotGap.classList.add('hidden');
      const namiotMCol = document.getElementById('dept-namiot-m-3d-col');
      if (namiotMCol) namiotMCol.classList.add('hidden');
      const namiotMGap = document.getElementById('namiot-m-spatial-gap');
      if (namiotMGap) namiotMGap.classList.add('hidden');
      import('../3d/namiot-viewer.js?v=bg_v17').then(m => m.destroyNamiotBackground()).catch(() => {});
      const namiotBgMount = document.getElementById('dept-namiot-bg-mount');
      if (namiotBgMount) namiotBgMount.innerHTML = '';
      const namiotMBgMount = document.getElementById('dept-namiot-m-bg-mount');
      if (namiotMBgMount) namiotMBgMount.innerHTML = '';

      const heroVideo = document.getElementById('modal-hero-video');
      if (heroVideo) {
        try { heroVideo.pause(); } catch(e) {}
      }
      // 1. Zdejmij wszelkie hover / is-active z kart oraz wyłącz pointer-events do zakończenia powrotu
      nodeElements.forEach(el => el.classList.remove('is-active'));
      if (nodesContainer) nodesContainer.style.pointerEvents = 'none';

      // 2. Schowanie widoku pełnoekranowego do środka i przywrócenie przewijania strony
      modalBackdrop.classList.add('is-hidden');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';

      // 3. Natychmiastowe uruchomienie płynnego powrotu (odzoomowanie kamery i wygaszenie nakładki)
      targetCameraZoom = 1;
      targetMouseFactor = 1;
      if (stageDimOverlay) stageDimOverlay.classList.remove('is-active');
      if (centerHub) centerHub.classList.remove('hub-vanished');
      deptOpener?.focus({ preventScroll: true });
      deptOpener = undefined;
    }

    window.openDeptModal = openDeptModal;
    window.closeDeptModal = closeDeptModal;

    window.closeDeptModal = closeDeptModal;

    if (modalCloseBtn) {
      modalCloseBtn?.addEventListener('click', closeDeptModal);
    }
    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeDeptModal();
    });

    window.addEventListener('keydown', (e) => {
      if (!modalBackdrop) return;
      if (e.key === 'Escape') closeDeptModal();
      if (!modalBackdrop.classList.contains('is-hidden') && e.key === 'ArrowLeft') {
        const prevIdx = (currentOpenDeptIdx - 1 + DEPARTMENTS.length) % DEPARTMENTS.length;
        openDeptModal(prevIdx);
      }
      if (!modalBackdrop.classList.contains('is-hidden') && e.key === 'ArrowRight') {
        const nextIdx = (currentOpenDeptIdx + 1) % DEPARTMENTS.length;
        openDeptModal(nextIdx);
      }
    });

    if (modalPrevDeptBtn) {
      modalPrevDeptBtn?.addEventListener('click', () => {
        const prevIdx = (currentOpenDeptIdx - 1 + DEPARTMENTS.length) % DEPARTMENTS.length;
        openDeptModal(prevIdx);
      });
    }

    if (modalNextDeptBtn) {
      modalNextDeptBtn?.addEventListener('click', () => {
        const nextIdx = (currentOpenDeptIdx + 1) % DEPARTMENTS.length;
        openDeptModal(nextIdx);
      });
    }

    // Obsługa przełącznika pełnoekranowego (Browser Fullscreen API)
    const toggleFullscreenBtn = document.getElementById('toggle-fullscreen-btn');
    const fsExpandIcon = document.getElementById('fullscreen-icon-expand');
    const fsCompressIcon = document.getElementById('fullscreen-icon-compress');
    const fsText = document.getElementById('fullscreen-text');

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }

    if (toggleFullscreenBtn) {
      toggleFullscreenBtn?.addEventListener('click', toggleFullscreen);
    }

    document.addEventListener('fullscreenchange', () => {
      const isFs = !!document.fullscreenElement;
      if (fsExpandIcon && fsCompressIcon) {
        if (isFs) {
          fsExpandIcon.classList.add('hidden');
          fsCompressIcon.classList.remove('hidden');
          if (fsText) fsText.textContent = 'Zamknij';
        } else {
          fsExpandIcon.classList.remove('hidden');
          fsCompressIcon.classList.add('hidden');
          if (fsText) fsText.textContent = 'Pełny Ekran';
        }
      }
      setTimeout(updateDimensions, 100);
    });


    // ══════════════════════════════════════════════════
    // OBSŁUGA INTERAKTYWNEGO STUDIA KALIBRACJI WYGLĄDU 3D
    // ══════════════════════════════════════════════════
    const tuningDock = document.getElementById('tuning-dock');
    // Klawisz 'T' przełącza widoczność docku kalibratora (dla trybu deweloperskiego / kalibracji)
    window.addEventListener('keydown', (e) => {
      if ((e.key === 't' || e.key === 'T') && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        if (tuningDock) {
          const isHidden = window.getComputedStyle(tuningDock).display === 'none';
          tuningDock.classList.remove('hidden');
          tuningDock.style.display = isHidden ? 'flex' : 'none';
          if (isHidden && tunePanel) tunePanel.classList.remove('hidden');
        }
      }
    });

    const tuneToggleBtn = document.getElementById('tune-toggle-btn');
    const tuneCloseBtn = document.getElementById('tune-close-btn');
    const tunePanel = document.getElementById('tune-panel');
    const tuneCopyBtn = document.getElementById('tune-copy-btn');
    const tuneCopyText = document.getElementById('tune-copy-text');
    const tuneResetBtn = document.getElementById('tune-reset-btn');

    // Slidery
    const sNodeSize = document.getElementById('slider-node-size');
    const sIconSize = document.getElementById('slider-icon-size');
    const sIconStroke = document.getElementById('slider-icon-stroke');
    const inputIconStroke = document.getElementById('input-icon-stroke');
    const sTentStroke = document.getElementById('slider-tent-stroke');
    const inputTentStroke = document.getElementById('input-tent-stroke');
    const sLogoScale = document.getElementById('slider-logo-scale');
    const sLogoY = document.getElementById('slider-logo-y');
    const sRadiusX = document.getElementById('slider-radius-x');
    const sRadiusY = document.getElementById('slider-radius-y');
    const sRadiusZ = document.getElementById('slider-radius-z');
    const sLabelY = document.getElementById('slider-label-y');
    const sLogoDistance = document.getElementById('slider-logo-distance');
    const vLogoDistance = document.getElementById('val-logo-distance');
    const sArcStart = document.getElementById('slider-arc-start');
    const sArcEnd = document.getElementById('slider-arc-end');
    const sOrbitOffsetY = document.getElementById('slider-orbit-offset-y');
    const sFlankSpread = document.getElementById('slider-flank-spread');
    const sArcDistribution = document.getElementById('slider-arc-distribution');
    const sBottomPinch = document.getElementById('slider-bottom-pinch');
    const sTopSpread = document.getElementById('slider-top-spread');
    const sArcExtension = document.getElementById('slider-arc-extension');
    const sLogoTitleSize = document.getElementById('slider-logo-title-size');
    const sLogoSloganSize = document.getElementById('slider-logo-slogan-size');
    const sCameraZoom = document.getElementById('slider-camera-zoom');
    const sVideoOpacity = document.getElementById('slider-video-opacity');
    const sOrbitThickness = document.getElementById('slider-orbit-thickness');
    const inputOrbitThickness = document.getElementById('input-orbit-thickness');
    const sOrbitOpacity = document.getElementById('slider-orbit-opacity');
    const btnOrbitStyleAnimated = document.getElementById('btn-orbit-style-animated');
    const btnOrbitStyleDashed = document.getElementById('btn-orbit-style-dashed');
    const btnOrbitStyleSolid = document.getElementById('btn-orbit-style-solid');

    // Etykiety wartości
    const vNodeSize = document.getElementById('val-node-size');
    const vIconSize = document.getElementById('val-icon-size');
    const vLogoScale = document.getElementById('val-logo-scale');
    const vLogoY = document.getElementById('val-logo-y');
    const vRadiusX = document.getElementById('val-radius-x');
    const vRadiusY = document.getElementById('val-radius-y');
    const vRadiusZ = document.getElementById('val-radius-z');
    const vLabelY = document.getElementById('val-label-y');
    const vArcStart = document.getElementById('val-arc-start');
    const vArcEnd = document.getElementById('val-arc-end');
    const vOrbitOffsetY = document.getElementById('val-orbit-offset-y');
    const vFlankSpread = document.getElementById('val-flank-spread');
    const vArcDistribution = document.getElementById('val-arc-distribution');
    const vBottomPinch = document.getElementById('val-bottom-pinch');
    const vTopSpread = document.getElementById('val-top-spread');
    const vArcExtension = document.getElementById('val-arc-extension');
    const vLogoTitleSize = document.getElementById('val-logo-title-size');
    const vLogoSloganSize = document.getElementById('val-logo-slogan-size');
    const vCameraZoom = document.getElementById('val-camera-zoom');
    const vVideoOpacity = document.getElementById('val-video-opacity');
    const vOrbitStyle = document.getElementById('val-orbit-style');
    const vOrbitThickness = document.getElementById('val-orbit-thickness');
    const vOrbitOpacity = document.getElementById('val-orbit-opacity');

    if (tuneToggleBtn && tunePanel) {
      tuneToggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        tunePanel.classList.toggle('hidden');
      });
    }

    if (tuneCloseBtn && tunePanel) {
      tuneCloseBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        tunePanel.classList.add('hidden');
      });
    }

    // 1. Wielkość węzłów (przycisków)
    if (sNodeSize && vNodeSize) {
      sNodeSize?.addEventListener('input', (e) => {
        const val = e.target.value;
        vNodeSize.textContent = val + ' px';
        document.documentElement.style.setProperty('--node-size', val + 'px');
      });
    }

    // 2. Wielkość ikon wewnątrz przycisków
    if (sIconSize && vIconSize) {
      sIconSize?.addEventListener('input', (e) => {
        const val = e.target.value;
        vIconSize.textContent = val + ' px';
        document.documentElement.style.setProperty('--icon-max-size', val + 'px');
      });
    }

    // 2b. Grubość piktogramów w ikonach (Stroke width)
    function updateIconStroke(val) {
      if (isNaN(val) || val <= 0) val = 0.5;
      val = parseFloat(val.toFixed(2));
      if (sIconStroke) sIconStroke.value = Math.min(6.0, val);
      if (inputIconStroke) inputIconStroke.value = val;
      document.documentElement.style.setProperty('--icon-stroke-width', val + 'px');
    }

    if (sIconStroke) {
      sIconStroke?.addEventListener('input', (e) => {
        updateIconStroke(parseFloat(e.target.value));
      });
    }

    if (inputIconStroke) {
      inputIconStroke?.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val)) {
          updateIconStroke(val);
        }
      });
    }

    // 2c. Dedykowana grubość piktogramu NAMIOTY
    let customTentStroke = 0.55;

    function updateTentStroke(val) {
      if (isNaN(val) || val < 0) val = 0;
      val = parseFloat(val.toFixed(2));
      customTentStroke = val;
      if (sTentStroke) sTentStroke.value = Math.min(2.0, val);
      if (inputTentStroke) inputTentStroke.value = val;
      document.documentElement.style.setProperty('--tent-stroke-width', val + 'px');
      document.documentElement.style.setProperty('--tent-stroke-color', val > 0 ? 'currentColor' : 'transparent');

      // Bezpośrednia, natychmiastowa aplikacja do wszystkich ścieżek namiotów w DOM (3D, Mobile, Modal)
      const tentPaths = document.querySelectorAll('.tent-svg-path, [data-id="namioty"] svg path, svg.tent-icon-svg path');
      tentPaths.forEach(p => {
        if (val <= 0) {
          p.style.stroke = 'transparent';
          p.style.strokeWidth = '0px';
        } else {
          p.style.stroke = 'currentColor';
          p.style.strokeWidth = val + 'px';
          p.style.strokeLinejoin = 'round';
          p.style.strokeLinecap = 'round';
        }
      });
    }

    if (sTentStroke) {
      sTentStroke?.addEventListener('input', (e) => {
        updateTentStroke(parseFloat(e.target.value));
      });
    }

    if (inputTentStroke) {
      inputTentStroke?.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val)) {
          updateTentStroke(val);
        }
      });
    }

    // 3. Skala logotypu
    if (sLogoScale && vLogoScale) {
      sLogoScale?.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value).toFixed(2);
        vLogoScale.textContent = val + 'x';
        document.documentElement.style.setProperty('--logo-scale', val);
      });
    }

    // 4. Pozycja pionowa logotypu
    if (sLogoY && vLogoY) {
      sLogoY?.addEventListener('input', (e) => {
        const val = e.target.value;
        vLogoY.textContent = val + ' px';
        document.documentElement.style.setProperty('--logo-shift-y', val + 'px');
      });
    }

    // 5. Promień X (Szerokość podkowy)
    if (sRadiusX && vRadiusX) {
      sRadiusX?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vRadiusX.textContent = val + ' px';
        customRadiusX = val;
        syncDistanceAfterAngleChange();
        updateDimensions();
      });
    }

    // 6. Promień Y (Głębokość podkowy)
    if (sRadiusY && vRadiusY) {
      sRadiusY?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vRadiusY.textContent = val + ' px';
        customRadiusY = val;
        updateDimensions();
      });
    }

    // 7. Promień Z (Głębia 3D)
    if (sRadiusZ && vRadiusZ) {
      sRadiusZ?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vRadiusZ.textContent = val + ' px';
        customRadiusZ = val;
        updateDimensions();
      });
    }

    // 8. Odstęp etykiety pod przyciskiem
    if (sLabelY && vLabelY) {
      sLabelY?.addEventListener('input', (e) => {
        const val = e.target.value;
        vLabelY.textContent = val + ' px';
        document.documentElement.style.setProperty('--label-offset-y', val + 'px');
      });
    }

    function updateFromLogoDistance(dist) {
      customLogoDistance = dist;
      if (vLogoDistance) vLogoDistance.textContent = dist + ' px';
      const rX = customRadiusX || 555;
      const ratio = Math.max(0.15, Math.min(0.95, dist / rX));
      const alphaDeg = (Math.asin(ratio) * 180) / Math.PI;
      
      // ART (prawa strona): -90 + alphaDeg
      customArcStartDeg = Math.round(-90 + alphaDeg);
      // FABRYKA LODU (lewa strona): 270 - alphaDeg
      customArcEndDeg = Math.round(270 - alphaDeg);

      if (sArcEnd && vArcEnd) {
        sArcEnd.value = customArcStartDeg;
        vArcEnd.textContent = customArcStartDeg + '°';
      }
      if (sArcStart && vArcStart) {
        sArcStart.value = customArcEndDeg;
        vArcStart.textContent = customArcEndDeg + '°';
      }
      updateDimensions();
    }

    function syncDistanceAfterAngleChange() {
      const rX = customRadiusX || 555;
      const xRight = Math.abs(Math.cos((customArcStartDeg * Math.PI) / 180) * rX);
      const xLeft = Math.abs(Math.cos((customArcEndDeg * Math.PI) / 180) * rX);
      const avgDist = Math.round((xRight + xLeft) / 2);
      if (sLogoDistance) sLogoDistance.value = avgDist;
      if (vLogoDistance) vLogoDistance.textContent = avgDist + ' px';
      customLogoDistance = avgDist;
    }

    // 8b. Główny suwak: Odległość od logo (ART & FABRYKA LODU)
    if (sLogoDistance) {
      sLogoDistance?.addEventListener('input', (e) => {
        updateFromLogoDistance(parseInt(e.target.value, 10));
      });
    }

    // 9. Kąt lewy podkowy (FABRYKA LODU)
    if (sArcStart && vArcStart) {
      sArcStart?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vArcStart.textContent = val + '°';
        customArcEndDeg = val; // Lewa strona to endDeg!
        syncDistanceAfterAngleChange();
        updateDimensions();
      });
    }

    // 10. Kąt prawy podkowy (ART)
    if (sArcEnd && vArcEnd) {
      sArcEnd?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vArcEnd.textContent = val + '°';
        customArcStartDeg = val; // Prawa strona to startDeg!
        syncDistanceAfterAngleChange();
        updateDimensions();
      });
    }

    // 11. Przesunięcie pionowe orbity podkowy
    if (sOrbitOffsetY && vOrbitOffsetY) {
      sOrbitOffsetY?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vOrbitOffsetY.textContent = val + ' px';
        customOrbitOffsetY = val;
        updateDimensions();
      });
    }

    // 12a. Rozstaw boczny (Flanki L/P)
    if (sFlankSpread && vFlankSpread) {
      sFlankSpread?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vFlankSpread.textContent = (val > 0 ? '+' : '') + val + '%';
        customFlankSpread = val;
        recalculateNodeParamPositions();
      });
    }

    // 12b. Wyrównanie łukowe (Równe fizyczne odstępy na elipsie w px)
    if (sArcDistribution && vArcDistribution) {
      sArcDistribution?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vArcDistribution.textContent = val + '%';
        customArcDistribution = val;
        recalculateNodeParamPositions();
      });
    }

    // 12c. Odstęp dolny: Technika / Logistyka (Środek)
    if (sBottomPinch && vBottomPinch) {
      sBottomPinch?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vBottomPinch.textContent = (val > 0 ? '+' : '') + val + '%';
        customBottomPinch = val;
        recalculateNodeParamPositions();
      });
    }

    // 12d. Rozstaw górny: ART i PRODUKCJA
    if (sTopSpread && vTopSpread) {
      sTopSpread?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vTopSpread.textContent = (val > 0 ? '+' : '') + val + '%';
        customTopSpread = val;
        recalculateNodeParamPositions();
      });
    }

    // 13. Długość domknięcia z fade'em ku logo
    if (sArcExtension && vArcExtension) {
      sArcExtension?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vArcExtension.textContent = val + '°';
        customArcExtension = val;
        updateDimensions();
      });
    }

    // 14. Wielkość głównego napisu pod logo
    if (sLogoTitleSize && vLogoTitleSize) {
      sLogoTitleSize?.addEventListener('input', (e) => {
        const val = e.target.value;
        vLogoTitleSize.textContent = val + ' px';
        document.documentElement.style.setProperty('--logo-title-size', val + 'px');
      });
    }

    // 15. Wielkość hasła/manifestu pod logo
    if (sLogoSloganSize && vLogoSloganSize) {
      sLogoSloganSize?.addEventListener('input', (e) => {
        const val = e.target.value;
        vLogoSloganSize.textContent = val + ' px';
        document.documentElement.style.setProperty('--logo-slogan-size', val + 'px');
      });
    }

    // 16. Siła zoomu kamery po kliknięciu
    if (sCameraZoom && vCameraZoom) {
      sCameraZoom?.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        vCameraZoom.textContent = val.toFixed(2) + 'x';
        customCameraZoom = val;
      });
    }

    // 17. Przezroczystość filmu w tle
    if (sVideoOpacity && vVideoOpacity) {
      sVideoOpacity?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vVideoOpacity.textContent = val + '%';
        document.documentElement.style.setProperty('--video-opacity', (val / 100).toFixed(2));
      });
    }

    // 18. Typ linii orbity (Styl: Animowana, Przerywana, Ciągła)
    const orbitStyleBtns = [
      { id: 'animated', el: btnOrbitStyleAnimated, label: 'Przerywana (Animowana)' },
      { id: 'dashed', el: btnOrbitStyleDashed, label: 'Przerywana (Statyczna)' },
      { id: 'solid', el: btnOrbitStyleSolid, label: 'Ciągła (Solid)' }
    ];

    function setOrbitStyle(styleKey) {
      customOrbitStyle = styleKey;
      orbitStyleBtns.forEach(item => {
        if (!item.el) return;
        if (item.id === styleKey) {
          item.el.className = 'orbit-style-choice-btn py-1.5 px-2 rounded text-[10px] font-bold uppercase tracking-wider transition-all bg-[#FACB7D] text-black shadow-[0_0_10px_rgba(250,203,125,0.3)]';
          if (vOrbitStyle) vOrbitStyle.textContent = item.label;
        } else {
          item.el.className = 'orbit-style-choice-btn py-1.5 px-2 rounded text-[10px] font-bold uppercase tracking-wider transition-all text-white/70 hover:text-white hover:bg-white/10';
        }
      });
      applyOrbitAppearance();
    }

    orbitStyleBtns.forEach(item => {
      if (item.el) {
        item.el.addEventListener('click', () => setOrbitStyle(item.id));
      }
    });

    // 19. Grubość linii orbity (Obsługa suwaka oraz bezpośredniego wpisywania wartości)
    function updateOrbitThickness(val) {
      if (isNaN(val) || val <= 0) val = 0.5;
      customOrbitThickness = val;
      if (sOrbitThickness) sOrbitThickness.value = Math.min(40, val);
      if (inputOrbitThickness) inputOrbitThickness.value = val;
      applyOrbitAppearance();
    }

    if (sOrbitThickness) {
      sOrbitThickness?.addEventListener('input', (e) => {
        updateOrbitThickness(parseFloat(e.target.value));
      });
    }

    if (inputOrbitThickness) {
      inputOrbitThickness?.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val)) {
          updateOrbitThickness(val);
        }
      });
    }

    // 20. Przezroczystość linii orbity (Opacity)
    if (sOrbitOpacity && vOrbitOpacity) {
      sOrbitOpacity?.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        vOrbitOpacity.textContent = val + '%';
        customOrbitOpacity = val;
        applyOrbitAppearance();
      });
    }

    // Kopiowanie wyselekcjonowanych wartości do schowka
    if (tuneCopyBtn) {
      tuneCopyBtn?.addEventListener('click', () => {
        const styleLabel = customOrbitStyle === 'solid' ? 'Ciągła' : (customOrbitStyle === 'dashed' ? 'Przerywana (Statyczna)' : 'Przerywana (Animowana)');
        const report = [
          `Wersja: Wersja 3 (Łuk Podkowy U-Shape)`,
          `Wielkość przycisków: ${sNodeSize.value}px`,
          `Wielkość ikon: ${sIconSize.value}px`,
          `Grubość piktogramów: ${inputIconStroke ? inputIconStroke.value : (sIconStroke ? sIconStroke.value : 1.5)}px`,
          `Grubość piktogramu Namioty: ${inputTentStroke ? inputTentStroke.value : (sTentStroke ? sTentStroke.value : 0.55)}px`,
          `Skala logotypu: ${parseFloat(sLogoScale.value).toFixed(2)}x`,
          `Pozycja logo Y: ${sLogoY.value}px`,
          `Promień podkowy X: ${sRadiusX.value}px`,
          `Promień podkowy Y: ${sRadiusY.value}px`,
          `Głębia Z: ${sRadiusZ.value}px`,
          `Odstęp etykiet: ${sLabelY.value}px`,
          `Odległość od logo (ART & FABRYKA LODU): ${sLogoDistance ? sLogoDistance.value : 310}px`,
          `Kąt lewy (FABRYKA LODU): ${sArcStart.value}°`,
          `Kąt prawy (ART): ${sArcEnd.value}°`,
          `Wysokość orbity (Offset Y): ${sOrbitOffsetY.value}px`,
          `Rozstaw boczny (Flanki L/P): ${sFlankSpread ? sFlankSpread.value : '+30'}%`,
          `Wyrównanie łukowe (Równe odstępy): ${sArcDistribution ? sArcDistribution.value : '85'}%`,
          `Zbliżenie dolne (Środek): ${sBottomPinch ? sBottomPinch.value : '15'}%`,
          `Rozstaw górny (ART & PRODUKCJA): ${sTopSpread ? sTopSpread.value : '+10'}%`,
          `Domknięcie łuku ku logo (Fade): ${sArcExtension ? sArcExtension.value : 22}°`,
          `Wielkość napisu pod logo: ${sLogoTitleSize ? sLogoTitleSize.value : 28}px`,
          `Wielkość hasła pod logo: ${sLogoSloganSize ? sLogoSloganSize.value : 20.5}px`,
          `Zoom kamery po kliknięciu: ${sCameraZoom ? parseFloat(sCameraZoom.value).toFixed(2) : '3.50'}x`,
          `Przezroczystość wideo w tle: ${sVideoOpacity ? sVideoOpacity.value : 60}%`,
          `Typ linii orbity: ${styleLabel}`,
          `Grubość linii orbity: ${customOrbitThickness ? customOrbitThickness.toFixed(1) : '2.5'}px`,
          `Przezroczystość linii orbity: ${sOrbitOpacity ? sOrbitOpacity.value : 100}%`
        ].join('\n');

        navigator.clipboard.writeText(report).then(() => {
          if (tuneCopyText) tuneCopyText.textContent = '✓ Skopiowano do schowka!';
          setTimeout(() => {
            if (tuneCopyText) tuneCopyText.textContent = 'Kopiuj wybrane wymiary';
          }, 2500);
        }).catch(() => {
          prompt('Skopiuj parametry ręcznie:', report);
        });
      });
    }

    // Resetowanie do wartości domyślnych
    if (tuneResetBtn) {
      tuneResetBtn?.addEventListener('click', () => {
        sNodeSize.value = 134;
        sIconSize.value = 145;
        if (sIconStroke) sIconStroke.value = 1.5;
        if (inputIconStroke) inputIconStroke.value = 1.5;
        if (sTentStroke) sTentStroke.value = 0.55;
        if (inputTentStroke) inputTentStroke.value = 0.55;
        updateTentStroke(0.55);
        sLogoScale.value = 1.70;
        sLogoY.value = -52;
        sRadiusX.value = 555;
        sRadiusY.value = 245;
        sRadiusZ.value = 0;
        sLabelY.value = 17;
        if (sLogoDistance) sLogoDistance.value = 376;
        if (vLogoDistance) vLogoDistance.textContent = '376 px';
        customLogoDistance = 376;
        sArcStart.value = 228;
        sArcEnd.value = -47;
        sOrbitOffsetY.value = 40;
        if (sFlankSpread) sFlankSpread.value = 20;
        if (sArcDistribution) sArcDistribution.value = 95;
        if (sBottomPinch) sBottomPinch.value = -40;
        if (sTopSpread) sTopSpread.value = 10;
        if (sArcExtension) sArcExtension.value = 22;
        if (sLogoTitleSize) sLogoTitleSize.value = 37;
        if (sLogoSloganSize) sLogoSloganSize.value = 15.0;
        if (sCameraZoom) sCameraZoom.value = 3.5;
        if (sVideoOpacity) sVideoOpacity.value = 60;
        if (sOrbitThickness) sOrbitThickness.value = 2.5;
        if (inputOrbitThickness) inputOrbitThickness.value = 2.5;
        if (sOrbitOpacity) sOrbitOpacity.value = 100;

        vNodeSize.textContent = '134 px';
        vIconSize.textContent = '145 px';
        vLogoScale.textContent = '1.70x';
        vLogoY.textContent = '-52 px';
        vRadiusX.textContent = '555 px';
        vRadiusY.textContent = '245 px';
        vRadiusZ.textContent = '0 px';
        vLabelY.textContent = '17 px';
        vArcStart.textContent = '228°';
        vArcEnd.textContent = '-47°';
        vOrbitOffsetY.textContent = '40 px';
        if (vFlankSpread) vFlankSpread.textContent = '+20%';
        if (vArcDistribution) vArcDistribution.textContent = '95%';
        if (vBottomPinch) vBottomPinch.textContent = '-40%';
        if (vTopSpread) vTopSpread.textContent = '+10%';
        if (vArcExtension) vArcExtension.textContent = '22°';
        if (vLogoTitleSize) vLogoTitleSize.textContent = '37.5 px';
        if (vLogoSloganSize) vLogoSloganSize.textContent = '20.25 px';
        if (vCameraZoom) vCameraZoom.textContent = '3.50x';
        if (vVideoOpacity) vVideoOpacity.textContent = '60%';
        if (vOrbitOpacity) vOrbitOpacity.textContent = '100%';

        setOrbitStyle('animated');
        customOrbitThickness = 2.5;
        customOrbitOpacity = 100;
        applyOrbitAppearance();

        document.documentElement.style.setProperty('--node-size', '134px');
        document.documentElement.style.setProperty('--icon-max-size', '145px');
        document.documentElement.style.setProperty('--icon-stroke-width', '1.5px');
        document.documentElement.style.setProperty('--logo-scale', '1.70');
        document.documentElement.style.setProperty('--logo-shift-y', '-52px');
        document.documentElement.style.setProperty('--label-offset-y', '17px');
        document.documentElement.style.setProperty('--logo-title-size', '37px');
        document.documentElement.style.setProperty('--logo-subtitle-size', '26px');
        document.documentElement.style.setProperty('--logo-slogan-size', '15px');
        document.documentElement.style.setProperty('--video-opacity', '0.60');

        customRadiusX = 555;
        customRadiusY = 245;
        customRadiusZ = 0;
        customArcStartDeg = -47;
        customArcEndDeg = 228;
        customOrbitOffsetY = 40;
        customFlankSpread = 20;
        customArcDistribution = 95;
        customBottomPinch = -40;
        customTopSpread = 10;
        customArcExtension = 22;
        customCameraZoom = 3.5;
        updateDimensions();
      });
    }

    // ════════════════════════════════════════════════════════════
    // WIDOK MOBILNY: GENEROWANIE 6 DZIAŁÓW (2 KOLUMNY Z POWIĘKSZONYMI PIKTOGRAMAMI)
    // ════════════════════════════════════════════════════════════
    function initMobileNodes() {
      const grid = document.getElementById('mobile-grid-container');
      if (!grid) return;

      const existingCards = grid.querySelectorAll('.mobile-node-card-btn');
      existingCards.forEach(c => c.remove());

      DEPARTMENTS.forEach((dept, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mobile-node-card-btn w-full p-0 group relative flex flex-col items-center justify-center text-center cursor-pointer select-none';
        btn.setAttribute('data-index', idx);
        btn.setAttribute('data-id', dept.id);
        btn.setAttribute('aria-label', dept.title);
        btn.setAttribute('aria-haspopup', 'dialog');

        btn.innerHTML = `
          <div class="mobile-node-icon-circle w-28 h-28 sm:w-32 sm:h-32 rounded-2xl sm:rounded-3xl flex items-center justify-center p-0.5 sm:p-1 z-10 mx-auto">
            <div class="icon-symbol-wrap w-full h-full flex items-center justify-center">
              ${dept.iconSvg}
            </div>
          </div>
          <div class="mt-2.5 w-full flex flex-col items-center justify-center text-center z-10">
            <h3 class="w-full text-center text-sm sm:text-base font-bold text-white group-hover:text-[#FACB7D] tracking-wider uppercase leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] transition-colors" style="font-family: 'Montserrat', sans-serif;">
              ${dept.title}
            </h3>
            <p class="w-full text-center text-[8px] sm:text-[9.5px] text-[#FACB7D] font-bold tracking-[0.16em] uppercase mt-0.5 leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] max-w-[140px] sm:max-w-[170px] mx-auto" style="font-family: 'Montserrat', sans-serif;">
              ${dept.subtitle}
            </p>
          </div>
        `;

        btn.addEventListener('click', () => {
          openDeptModal(idx, btn);
        });

        grid.appendChild(btn);
      });
    }

    // Hero z działami istnieje tylko na stronie głównej
    const HAS_HERO = !!nodesContainer;
    if (HAS_HERO) {
      init3DNodes();
      initMobileNodes();
      updateDimensions();
      renderLoop();
      updateTentStroke(0.55);
    }

    // ── KOMPATYBILNOŚĆ Z SYSTEMEM OFERTY (openOfferModal) ───────────
    function openOfferModal(catKey = 'art') {
      const mapping = {
        art: 0,
        bar: 1,
        produkcja: 2,
        logistyka: 3,
        namioty: 4,
        'fabryka-lodu': 5,
        lod: 5,
        ice: 5
      };
      let idx = 0;
      if (typeof catKey === 'number') {
        idx = catKey;
      } else if (typeof catKey === 'string') {
        const k = catKey.toLowerCase();
        idx = mapping[k] !== undefined ? mapping[k] : (DEPARTMENTS.findIndex(d => d.id === k) !== -1 ? DEPARTMENTS.findIndex(d => d.id === k) : 0);
      }
      openDeptModal(idx);
    }
    window.openOfferModal = openOfferModal;

        // ── AUTOMATYCZNY SLIDESHOW W SEKCJI O NAS (CO 4 SEKUNDY) ───────────────────
    const aboutPhotos = [
      { url: 'assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184559.webp' },
      { url: 'assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184726.webp' },
      { url: 'assets/images/aktualnosci/flamingo-party/flamingo-party-515278312_24568059902801661_2577079048995295614_n (1).webp' },
      { url: 'assets/images/aktualnosci/riverlights/riverlights-499803643_689521353937834_979966908159767657_n.webp' },
      { url: 'assets/images/aktualnosci/jungle/jungle-525708708_24773913912216258_7839237749100248436_n.webp' },
      { url: 'assets/images/aktualnosci/live-nation/live-nation-IMG20250717212559.webp' },
      { url: 'assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Messenger_creation_FF3F5F84-68AA-43D7-9E30-38A743556145.webp' },
      { url: 'assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250816003357.webp' },
      { url: 'assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-IMG_0145.webp' },
      { url: 'assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-Kopia IMG-20251120-WA0002.webp' },
      { url: 'assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0240.webp' },
      { url: 'assets/images/2024.12.31-Art-Bar-73-2.webp' },
      { url: 'assets/images/gallery/2023.03.31-Pandora-Two-Worlds-140-2.webp' },
      { url: 'assets/images/gallery/2023.03.31-Pandora-Two-Worlds-20-1.webp' },
      { url: 'assets/images/gallery/2023.03.31-Pandora-Two-Worlds-58-2-1536x1024.webp' },
      { url: 'assets/images/gallery/2023.03.31-Pandora-Two-Worlds-67-2-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-107-1-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-108-1-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-111-1-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-113-1-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-40-1-1536x1024.webp' },
      { url: 'assets/images/gallery/2024.12.31-Art-Bar-73-1-1536x1024.webp' },
      { url: 'assets/images/gallery/ArtBar02.03-8-z-462-scaled.webp' }
    ];
    let aboutSlideIdx = 0;
    let aboutSlideSlot = 1;

    function advanceAboutSlideshow() {
      if (!aboutPhotos || aboutPhotos.length <= 1) return;
      aboutSlideIdx = (aboutSlideIdx + 1) % aboutPhotos.length;
      const nextSlide = aboutPhotos[aboutSlideIdx];

      const img1 = document.getElementById('about-slideshow-img-1');
      const img2 = document.getElementById('about-slideshow-img-2');
      if (!img1 || !img2) return;

      const bgImg1 = document.getElementById('about-bg-img-1');
      const bgImg2 = document.getElementById('about-bg-img-2');

      if (aboutSlideSlot === 1) {
        img2.src = nextSlide.url;
        img2.classList.remove('opacity-0');
        img2.classList.add('opacity-100');
        img1.classList.remove('opacity-100');
        img1.classList.add('opacity-0');

        if (bgImg1 && bgImg2) {
          bgImg2.src = nextSlide.url;
          bgImg2.style.opacity = '0.22';
          bgImg1.style.opacity = '0';
        }

        aboutSlideSlot = 2;
      } else {
        img1.src = nextSlide.url;
        img1.classList.remove('opacity-0');
        img1.classList.add('opacity-100');
        img2.classList.remove('opacity-100');
        img2.classList.add('opacity-0');

        if (bgImg1 && bgImg2) {
          bgImg1.src = nextSlide.url;
          bgImg1.style.opacity = '0.22';
          bgImg2.style.opacity = '0';
        }

        aboutSlideSlot = 1;
      }
    }

    let aboutSlideshowInterval = reducedMotion.matches ? undefined : setInterval(advanceAboutSlideshow, 4000);

    const aboutContainer = document.getElementById('about-slideshow-container');
    if (aboutContainer) {
      aboutContainer?.addEventListener('click', () => {
        openAboutGallery(aboutSlideIdx);
      });
      aboutContainer?.addEventListener('mouseenter', () => {
        clearInterval(aboutSlideshowInterval);
      });
      aboutContainer?.addEventListener('mouseleave', () => {
        clearInterval(aboutSlideshowInterval);
        if (!reducedMotion.matches) aboutSlideshowInterval = setInterval(advanceAboutSlideshow, 4000);
      });
    }

    // ── PRELOADER STRONY (ZŁOTE KWADRATY ARTBAR) ─────────────────────────────
    function dismissPreloader() {
      const preloader = document.getElementById('page-preloader');
      if (preloader && !preloader.classList.contains('preloader-hidden')) {
        preloader.classList.add('preloader-hidden');
        setTimeout(() => {
          preloader.style.display = 'none';
        }, 750);
      }
    }

    // Płynne schowanie po pełnym wczytaniu strony (z minimalnym czasem dla estetyki animacji)
    window.addEventListener('load', () => {
      setTimeout(dismissPreloader, 850);
    });

    // Zabezpieczenie awaryjne (fallback max 2.5s na wypadek opóźnień sieciowych)
    setTimeout(dismissPreloader, 2500);

    // ═════════════════════════════════════════════════════════════════════
    // INTERAKTYWNY SILNIK PRZECIĄGANIA I BEZWŁADNOŚCI PASKA PARTNERÓW
    // ═════════════════════════════════════════════════════════════════════
    (function initPartnerMarqueeSystem() {
      const container = document.getElementById('partner-marquee-container');
      const track = document.getElementById('partner-marquee-track');
      const group1 = document.getElementById('partner-group-1');
      if (!container || !track || !group1) return;

      // Wyłącz domyślną animację CSS i przejmij kontrolę płynnym silnikiem 60/120fps
      track.style.animation = 'none';

      let currentX = 0;
      const autoSpeed = reducedMotion.matches ? 0 : 0.9; // prędkość spokojnego płynięcia skalibrowana w 4K
      let isDragging = false;
      let startPointerX = 0;
      let dragStartX = 0;
      let velocity = 0;
      let lastPointerX = 0;
      let lastPointerTime = 0;
      let isHovered = false;
      let wrapWidth = 0;

      function updateWrapWidth() {
        if (group1 && group1.offsetWidth > 0) {
          wrapWidth = group1.offsetWidth;
        }
      }

      window.addEventListener('resize', updateWrapWidth);

      // Obsługa Pointer Events (Mysz, Dotyk, Piórko)
      container?.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDragging = true;
        startPointerX = e.clientX;
        dragStartX = currentX;
        velocity = 0;
        lastPointerX = e.clientX;
        lastPointerTime = performance.now();
        container.classList.add('cursor-grabbing');
        container.classList.remove('cursor-grab');
        try { container.setPointerCapture(e.pointerId); } catch(err){}
      });

      container?.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startPointerX;
        currentX = dragStartX + dx;

        const now = performance.now();
        const dt = now - lastPointerTime;
        if (dt > 8) {
          velocity = ((e.clientX - lastPointerX) / dt) * 16.67;
          lastPointerX = e.clientX;
          lastPointerTime = now;
        }
      });

      function endDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        container.classList.remove('cursor-grabbing');
        container.classList.add('cursor-grab');
        try { container.releasePointerCapture(e.pointerId); } catch(err){}
      }

      container?.addEventListener('pointerup', endDrag);
      container?.addEventListener('pointercancel', endDrag);

      // container?.addEventListener('mouseenter', () => { isHovered = true; });
      // container?.addEventListener('mouseleave', () => { isHovered = false; });

      // Przewijanie scrollem wyłączone (strona przewija się naturalnie pionowo)

      function marqueeLoop() {
        if (!isDragging) {
          if (Math.abs(velocity) > 0.05) {
            currentX += velocity;
            velocity *= 0.94; // gładkie tłumienie bezwładności
          } else {
            velocity = 0;
            currentX -= autoSpeed;
          }
        }

        // Bezszwowe zapętlenie w obu kierunkach (lewo i prawo)
        if (wrapWidth > 0) {
          while (currentX <= -wrapWidth) currentX += wrapWidth;
          while (currentX > 0) currentX -= wrapWidth;
        }

        track.style.transform = `translate3d(${currentX}px, 0, 0)`;
        requestAnimationFrame(marqueeLoop);
      }

      setTimeout(() => {
        updateWrapWidth();
        requestAnimationFrame(marqueeLoop);
      }, 50);

      track.querySelectorAll('img').forEach(img => {
        if (img.complete) {
          updateWrapWidth();
        } else {
          img.addEventListener('load', updateWrapWidth);
        }
      });
    })();

  

    // ═════════════════════════════════════════════════════════════════════
    // SYSTEM ZARZĄDZANIA AKTUALNOŚCIAMI I HISTORIĄ WPISÓW ARTBAR
    // ═════════════════════════════════════════════════════════════════════
    // =========================================================================
    // WSPÓŁRZĘDNE KADROWANIA MINIATUR (FOCAL POINTS)
    // =========================================================================
    const ARTBAR_IMAGE_FOCAL_POINTS = {
      "mlynowa-1": { x: 50, y: 0 },
      "mlynowa-2": { x: 50, y: 20 },
      "mlynowa-3": { x: 49, y: 49 },
      "mlynowa-4": { x: 50, y: 16 },
      "flamingo-1": { x: 50, y: 0 },
      "flamingo-2": { x: 50, y: 45 },
      "flamingo-3": { x: 50, y: 29 },
      "flamingo-4": { x: 50, y: 24 },
      "flamingo-5": { x: 50, y: 68 },
      "riverlights-1": { x: 50, y: 51 },
      "riverlights-2": { x: 50, y: 21 },
      "riverlights-3": { x: 50, y: 62 },
      "riverlights-4": { x: 50, y: 76 },
      "riverlights-5": { x: 50, y: 56 },
      "riverlights-6": { x: 50, y: 29 },
      "przyjazn-1": { x: 50, y: 45 },
      "przyjazn-2": { x: 50, y: 3 },
      "przyjazn-3": { x: 50, y: 42 },
      "przyjazn-4": { x: 50, y: 10 },
      "przyjazn-5": { x: 50, y: 31 },
      "jungle-1": { x: 50, y: 45 },
      "jungle-2": { x: 50, y: 40 },
      "jungle-3": { x: 50, y: 23 },
      "jungle-4": { x: 50, y: 77 },
      "silesia-1": { x: 50, y: 59 },
      "silesia-2": { x: 50, y: 37 },
      "silesia-3": { x: 50, y: 29 },
      "live-nation-1": { x: 50, y: 61 },
      "live-nation-2": { x: 50, y: 43 },
      "planteray-1": { x: 50, y: 60 },
      "planteray-2": { x: 50, y: 37 },
      "planteray-3": { x: 50, y: 34 }
    };

    function getImageObjectPosition(url) {
      if (!url) return '50% 50%';
      for (const [key, pt] of Object.entries(ARTBAR_IMAGE_FOCAL_POINTS)) {
        if (url.includes(key)) {
          return `${pt.x}% ${pt.y}%`;
        }
      }
      return '50% 50%';
    }

    const artbarNewsDatabase = [
      {
        id: 'targi-event-expo-poland',
        num: '40',
        date: '29.09-01.10.2026',
        fullDate: '29.09-01.10.2026 · Polska',
        title: 'Targi Event Expo Poland w Nadarzynie',
        excerpt: 'W dniach 29 września – 1 października 2026 roku Art Bar Solutions uczestniczyło w targach Event Expo Poland w Nadarzynie. Była to świetna okazja, by zaprezentować naszą ofertę barową, pokazać możliwości aranżacji przestrzeni eventowych i spotkać się z ludźmi, którzy tak jak my lubią tworzyć ciekawe rzeczy.',
        s1: 'W dniach 29 września – 1 października 2026 roku Art Bar Solutions uczestniczyło w targach Event Expo Poland w Nadarzynie. Była to świetna okazja, by zaprezentować naszą ofertę barową, pokazać możliwości aranżacji przestrzeni eventowych i spotkać się z ludźmi, którzy tak jak my lubią tworzyć ciekawe rzeczy.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-829738134_29214744774799794_1353027114779338448_n.webp',
        images: ["assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-829738134_29214744774799794_1353027114779338448_n.webp", "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-829968750_29214744761466462_744772577248014698_n.webp", "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-831240202_29214744764799795_5896056766345836499_n.webp", "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-831327300_29214744768133128_6996826654849923360_n.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Na targach przygotowaliśmy przestrzeń łączącą charakterystyczny złoty kolor Art Bar Solutions z przytulną strefą wypoczynkową w stylu boho. Stworzyliśmy miejsce, w którym można było na chwilę zwolnić, napić się dobrej kawy, porozmawiać o biznesie i wymienić pomysłami. Nie zabrakło również naszego baru z pełną ofertą, który umilał targowy czas odwiedzającym.

Event Expo Poland to dla nas przede wszystkim ludzie i inspirujące rozmowy. Przez trzy dni odbyliśmy wiele spotkań biznesowych, wymienialiśmy się doświadczeniami, poznawaliśmy nowe perspektywy i nawiązaliśmy kontakty, które mamy nadzieję zaowocują wspólnymi projektami.`,
        bulletsTitle: null,
        bulletsSubtitle: 'Realizacja naszej strefy była możliwa dzięki współpracy z partnerami, którym serdecznie dziękujemy:',
        bullets: [
          'Technika i multimedia: Contech Multimedia (https://www.facebook.com/aparaturasymultaniczna)',
          'Meble eventowe: Tosca Rent – wypożyczalnia mebli eventowych (https://www.instagram.com/tosca.rent/)'
        ],
        effect: `Targi po raz kolejny pokazały nam, jak ważne jest połączenie dobrego pomysłu, dopracowanej przestrzeni i sprawnej realizacji. W Art Bar Solutions łączymy kreatywne podejście z własnymi zasobami i doświadczeniem produkcyjnym, tworząc bary eventowe, strefy wypoczynkowe i kompleksowe realizacje na targi, festiwale, koncerty oraz wydarzenia marek.

Planujesz targi, event firmowy lub wydarzenie promujące Twoją markę? Porozmawiajmy o Twoim pomyśle. Zaprojektujemy przestrzeń, zadbamy o jej charakter i przełożymy kreatywną koncepcję na gotową realizację.`,
        footerNote: `Skontaktuj się z Art Bar Solutions i stwórzmy razem coś wyjątkowego!`,
      },
      {
        id: 'event-w-stylu-boho',
        num: '39',
        date: '04.09.2026',
        fullDate: '04.09.2026 · Polska',
        title: 'Event w stylu boho dla firmy Be About na Torze Służewiec',
        excerpt: '4 września 2026 roku na warszawskim Torze Służewiec odbył się klimatyczny event firmowy dla Be About. To już nasza kolejna udana współpraca z tym partnerem! Zespół Art Bar Solutions odpowiadał za kompleksową obsługę stref barowych podczas wydarzenia, które łączyło swobodną atmosferę z dopracowaną oprawą w stylistyce boho.',
        s1: '4 września 2026 roku na warszawskim Torze Służewiec odbył się klimatyczny event firmowy dla Be About. To już nasza kolejna udana współpraca z tym partnerem! Zespół Art Bar Solutions odpowiadał za kompleksową obsługę stref barowych podczas wydarzenia, które łączyło swobodną atmosferę z dopracowaną oprawą w stylistyce boho.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/event-w-stylu-boho/event-w-stylu-boho-IMG20260904185350.webp',
        images: ["assets/images/aktualnosci/event-w-stylu-boho/event-w-stylu-boho-IMG20260904185350.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Naszym głównym zadaniem była profesjonalna obsługa barmańska i zapewnienie niezwykle sprawnego serwisu dla uczestników w wymagającej formule <strong>open-bar</strong>. Przy dużych wydarzeniach plenerowych kluczowe jest odpowiednie przygotowanie zespołu oraz perfekcyjna organizacja pracy za barem. To właśnie dzięki nim utrzymaliśmy pełną płynność obsługi przez cały czas trwania eventu, a powracający klient jest dla nas najlepszym dowodem na to, że robimy to dobrze.`,
        bullets: [],
        effect: `<strong>Art Bar Solutions – obsługa barowa eventów firmowych</strong>

Zapewniamy profesjonalną obsługę stref barowych podczas eventów firmowych, imprez plenerowych i wydarzeń specjalnych. Dopasowujemy organizację serwisu do charakteru wydarzenia, lokalizacji i potrzeb organizatora.`,
        footerNote: `Planujesz event firmowy lub plenerowy? Skontaktuj się z Art Bar Solutions i powierz nam obsługę stref barowych.`,
      },
      {
        id: 'xii-festiwal-whisky-na',
        num: '38',
        date: '28-29.08.2026',
        fullDate: '28-29.08.2026 · Polska',
        title: 'XII Festiwal Whisky na Hipodromie w Sopocie',
        excerpt: 'Za nami nasza największa produkcja w tym roku! W dniach 28–29 sierpnia 2026 roku na terenie sopockiego Hipodromu odbyła się XII edycja Festiwalu Whisky Sopot. Przez dwa dni ponad 5 tysięcy uczestników odkrywało świat alkoholi premium na ogromnej przestrzeni 12 000 m², a zespół Art Bar Solutions odpowiadał za całościową realizację tego przedsięwzięcia.',
        s1: 'Za nami nasza największa produkcja w tym roku! W dniach 28–29 sierpnia 2026 roku na terenie sopockiego Hipodromu odbyła się XII edycja Festiwalu Whisky Sopot. Przez dwa dni ponad 5 tysięcy uczestników odkrywało świat alkoholi premium na ogromnej przestrzeni 12 000 m², a zespół Art Bar Solutions odpowiadał za całościową realizację tego przedsięwzięcia.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-1.webp',
        images: ["assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-1.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-2.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-3.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-4.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-5.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-6.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-7.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-8.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-9.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-10.webp", "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-11.webp"],
        hasMaterials: true,
        videoUrl: 'assets/video/realizacje/festiwal-whisky-sopot-2026.mp4',
        videoPoster: 'assets/images/realizacje/festiwal-whisky-sopot-2026/okladka.webp',
        intro: ``,
        bulletsTitle: null,
        bulletsSubtitle: 'Zakres naszej pracy obejmował kluczowe obszary produkcji, dzięki którym festiwal (w tym liczne degustacje, warsztaty, koncerty i rozbudowane strefy tematyczne) mógł funkcjonować na najwyższym poziomie. Przejęliśmy odpowiedzialność za:',
        bullets: ["<strong>Art:</strong> koncepcja i projekty przestrzeni oraz <strong>scenografia festiwalu</strong>, z wirtualnym spacerem po terenie przygotowanym już na etapie projektu. Do tego komunikacja marketingowa wydarzenia i spójny wizerunek całego festiwalu.", "<strong>Bar:</strong> bary dla wystawców pełniące rolę stoisk: miejsca degustacji, prezentacji marek i rozmów z gośćmi.", "<strong>Produkcja:</strong> kompleksowa produkcja festiwalu i realizacja całego wydarzenia na miejscu, łącznie z techniką eventową.", "<strong>Logistyka:</strong> logistyka i zabezpieczenie całego terenu festiwalu.", "<strong>Namioty:</strong> infrastruktura festiwalu: namioty, scena i zaplecze.", "<strong>Fabryka lodu:</strong> lód z własnej produkcji dla barów wszystkich wystawców."],
        effectTitle: 'Projekt na papierze, realizacja w rzeczywistości',
        effect: `Jesteśmy dumni, że udało nam się <strong>odwzorować w skali jeden do jednego</strong> wielki projekt przygotowany na zlecenie <strong>United Beverages</strong> oraz <strong>Domu Whisky</strong>. Za imponującym efektem końcowym, widocznym dla każdego uczestnika, stały miesiące rygorystycznego planowania, dziesiątki spotkań i intensywna praca całego naszego zespołu. To właśnie na tym wczesnym etapie zapadały kluczowe decyzje operacyjne, które przełożyły się na funkcjonalność i jakość wydarzenia.

XII edycja Festiwalu Whisky Sopot to doskonały przykład realizacji, w której połączyliśmy szerokie kompetencje w jeden sprawnie działający organizm – od planowania, przez techniczne przygotowanie przestrzeni, aż po ostateczny sukces wydarzenia.`,
        footerNote: `Planujesz wydarzenie na dużą skalę? Art Bar Solutions oferuje kompleksową produkcję eventów. Łączymy potężne zaplecze techniczne, perfekcyjną organizację i bezbłędną realizację Twoich wizji. Skontaktuj się z nami – porozmawiajmy o Twoim kolejnym evencie.`,
      },
      {
        id: 'festiwal-wisloujscie-2026',
        num: '37',
        date: '21-23.08.2026',
        fullDate: '21-23.08.2026 · Polska',
        title: 'Wisłoujście Festival 2026 – kompleksowa produkcja stref barowych',
        excerpt: 'W dniach 21–23 sierpnia 2026 roku po raz kolejny gościliśmy na Wisłoujście Festival w Gdańsku. Zespół Art Bar Solutions odpowiadał w całości produkcyjnie za wszystkie strefy barowe na terenie festiwalu, dostarczając infrastrukturę idealnie dopasowaną do unikalnego klimatu tego wydarzenia.',
        s1: 'W dniach 21–23 sierpnia 2026 roku po raz kolejny gościliśmy na Wisłoujście Festival w Gdańsku. Zespół Art Bar Solutions odpowiadał w całości produkcyjnie za wszystkie strefy barowe na terenie festiwalu, dostarczając infrastrukturę idealnie dopasowaną do unikalnego klimatu tego wydarzenia.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20260820213841.webp',
        images: [
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20260820213841.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG_20260826_023021_862.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG_20260826_023021_944.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG_20260826_023020_879.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Kolorowe bary Wisłoujścia na naszych modułach</strong>

W ramach tej realizacji stworzyliśmy wielobarwne strefy, opierając konstrukcję na naszych sprawdzonych modułach barowych. Cała zabudowa została precyzyjnie obrandowana i zintegrowana z identyfikacją wizualną festiwalu. Mocne, kolorowe podświetlenie podkreślało formę konstrukcji, budując niesamowity efekt wizualny po zmroku i stając się integralnym elementem elektronicznej scenografii wydarzenia.

Dzięki przemyślanemu wykorzystaniu naszych modułów, połączyliśmy efektowny design z pełną funkcjonalnością, gwarantując organizatorom idealne zaplecze do sprawnej pracy podczas intensywnych, festiwalowych nocy.`,
        bullets: [],
        effectTitle: 'Art Bar Solutions – produkcja stref barowych na festiwale',
        effect: `Projektujemy, dostarczamy i produkujemy infrastrukturę barową w pełni dostosowaną do przestrzeni, identyfikacji wizualnej marki oraz wysokich wymagań organizacyjnych. Mamy doświadczenie w obsłudze największych imprez masowych w Polsce.`,
        footerNote: `Planujesz festiwal lub event plenerowy? Skontaktuj się z Art Bar Solutions – dostarczymy i wyprodukujemy strefy barowe, które zrobią wrażenie na uczestnikach i zapewnią maksymalną wydajność sprzedażową.`,
      },
      {
        id: 'rap-poludnie-w-bielsko',
        num: '36',
        date: '31.07-02.08.2026',
        fullDate: '31.07-02.08.2026 · Polska',
        title: 'Rap Południe 2026: strefa barowa od pustego placu po gotowy bar',
        excerpt: '31 lipca – 2 sierpnia 2026 roku na Lotnisku Aleksandrowice w Bielsku-Białej odbyła się pierwsza edycja Rap Południe, festiwalu rapowego, który zgromadził kilkadziesiąt tysięcy uczestników. Art Bar Solutions zrealizowało całą strefę barową: od infrastruktury po przestrzeń gotową do obsługi festiwalowej publiczności.',
        s1: '31 lipca – 2 sierpnia 2026 roku na Lotnisku Aleksandrowice w Bielsku-Białej odbyła się pierwsza edycja Rap Południe, festiwalu rapowego, który zgromadził kilkadziesiąt tysięcy uczestników. Art Bar Solutions zrealizowało całą strefę barową: od infrastruktury po przestrzeń gotową do obsługi festiwalowej publiczności.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_084240.webp',
        images: [
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_084240.webp",
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_093742.webp",
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-20260730_120318.webp",
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-20260730_171804.webp",
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_214514.webp",
          "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_214908.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: ``,
        bulletsTitle: 'Zakres prac',
        bulletsSubtitle: 'Po naszej stronie była cała infrastruktura strefy:',
        bullets: [
          'dostawa i montaż namiotu',
          'przygotowanie podłogi',
          'instalacja barów'
        ],
        effect: `Powstała spójna i funkcjonalna przestrzeń, dopasowana do skali wydarzenia i intensywnego ruchu uczestników. Jedna realizacja, pełne zaplecze techniczne i kompleksowa organizacja w jednych rękach.

### <strong>Art Bar Solutions: kompleksowa infrastruktura festiwalowa</strong>

Zapewniamy pełną produkcję stref barowych na festiwale i koncerty: zadaszenie, podłogi, konstrukcje barowe i przygotowanie przestrzeni do działania. Dzięki własnym zasobom i przeszkolonemu zespołowi realizujemy szeroki zakres prac w ramach jednego projektu.`,
        footerNote: `Organizujesz festiwal lub koncert? Powierz Art Bar Solutions kompleksowe przygotowanie infrastruktury barowej – od pustej przestrzeni po gotową strefę →`,
      },
      {
        id: 'zakup-namiotow-i-szkolenie',
        num: '35',
        date: '27.07.2026',
        fullDate: '27.07.2026 · Polska',
        title: 'Nowe namioty stretch: 300 m² zadaszonej przestrzeni na Twoje wydarzenie',
        excerpt: '27 lipca 2026 roku powiększyliśmy zaplecze Art Bar Solutions o dwa namioty stretch po 150 m² każdy. Tego samego dnia nasz zespół przeszedł w Poznaniu szkolenie techniczno-montażowe, więc zadaszone strefy plenerowe realizujemy teraz w całości na własnym sprzęcie i z własną ekipą.',
        s1: '27 lipca 2026 roku powiększyliśmy zaplecze Art Bar Solutions o dwa namioty stretch po 150 m² każdy. Tego samego dnia nasz zespół przeszedł w Poznaniu szkolenie techniczno-montażowe, więc zadaszone strefy plenerowe realizujemy teraz w całości na własnym sprzęcie i z własną ekipą.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/zakup-namiotow-i-szkolenie/zakup-namiotow-i-szkolenie-IMG20260727140534.webp',
        images: [
          "assets/images/aktualnosci/zakup-namiotow-i-szkolenie/zakup-namiotow-i-szkolenie-IMG20260727140534.webp",
          "assets/images/aktualnosci/zakup-namiotow-i-szkolenie/zakup-namiotow-i-szkolenie-IMG20260727143134.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Elastyczna forma, nowoczesny wygląd</strong>

Namioty stretch mają elastyczną konstrukcję i charakterystyczną, płynną formę. Dzięki temu tworzymy z nich zadaszone strefy o nowoczesnym wyglądzie, dopasowane do przestrzeni i charakteru wydarzenia. Łącznie mamy do dyspozycji 300 m² zadaszenia.

### <strong>Własny sprzęt, przeszkolony zespół</strong>

Szkolenie techniczno-montażowe z zakresu infrastruktury eventowej przygotowało nasz zespół do samodzielnego montażu namiotów. Kolejne projekty realizujemy więc na własnym sprzęcie i z własnymi, przeszkolonymi pracownikami, a klientom oferujemy szerszy zakres usług.`,
        bulletsTitle: 'Jakie wydarzenia obsłużymy z namiotami stretch?',
        bulletsSubtitle: 'Nowa infrastruktura sprawdzi się przy:',
        bullets: [
          'strefach barowych, chilloutach<br>i&nbsp;przestrzeniach VIP',
          'festiwalach, koncertach<br>i&nbsp;wydarzeniach plenerowych',
          'imprezach firmowych i weselach',
          'zadaszeniu stref gastronomicznych<br>i&nbsp;przestrzeni dla gości',
          'miejscach spotkań<br>i&nbsp;aktywacjach marek'
        ],
        effect: '',
        footerNote: `Większe możliwości, jeden zespół, kompleksowa realizacja. Skontaktuj się z nami i sprawdź, jak wykorzystamy namioty stretch podczas Twojego wydarzenia →`,
      },
      {
        id: 'sikelia-di-tarrazzino-w',
        num: '34',
        date: '21.06.2026',
        fullDate: '21.06.2026 · Polska',
        title: 'Sikelia di Terrazzino w warszawskim Koneserze',
        excerpt: '21 czerwca 2026 roku obsługiwaliśmy strefę barową podczas kolejnej edycji Sikelia di Terrazzino w warszawskim Koneserze. Tym razem przygotowaliśmy bar w stylu włoskim, dopasowany do charakteru spotkania i jego oprawy.',
        s1: '21 czerwca 2026 roku obsługiwaliśmy strefę barową podczas kolejnej edycji Sikelia di Terrazzino w warszawskim Koneserze. Tym razem przygotowaliśmy bar w stylu włoskim, dopasowany do charakteru spotkania i jego oprawy.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/sikelia-di-tarrazzino-w/sikelia-di-tarrazzino-w-IMG-20260621-WA0005.webp',
        images: ["assets/images/aktualnosci/sikelia-di-tarrazzino-w/sikelia-di-tarrazzino-w-IMG-20260621-WA0005.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Intensywny czerwcowy weekend</strong>

Sikelia di Terrazzino zamknęła dla nas bardzo intensywny weekend. Dzień wcześniej, realizowaliśmy strefę barową na Before Festival w Siedlcach oraz na Barber Night, również w Koneserze.

### <strong>Jedno miejsce, dwa różne charaktery</strong>

Dwie realizacje w tej samej lokalizacji, ale o zupełnie innym klimacie, dobrze pokazują, jak elastycznie dopasowujemy nasze rozwiązania do wydarzenia: inny styl baru, inna oprawa, ten sam standard obsługi.`,
        bullets: [],
        effect: `Zapewniamy profesjonalną obsługę stref barowych oraz rozwiązania dopasowane do stylu i skali wydarzenia. Od festiwali muzycznych po kameralne spotkania w duchu włoskiej atmosfery dbamy o sprawną organizację i spójny charakter każdej realizacji.`,
        footerNote: `Planujesz wydarzenie w Warszawie lub innym mieście? Skontaktuj się z Art Bar Solutions i porozmawiajmy o Twojej strefie barowej.`,
      },
      {
        id: 'before-festival-w-siedlcach',
        num: '33',
        date: '20-21.06.2026',
        fullDate: '20-21.06.2026 · Polska',
        title: 'Before Festival 2026: kilkunastometrowe bary modułowe od Art Bar Solutions',
        excerpt: '20–21 czerwca 2026 roku w Siedlcach odbył się Before Festival, coroczny festiwal hip-hopowy, który otwiera letni sezon koncertowy w Polsce. Art Bar Solutions odpowiadało za produkcję barów eventowych festiwalu: 2 kilkunastometrowych barów z pełną identyfikacją wizualną.',
        s1: '20–21 czerwca 2026 roku w Siedlcach odbył się Before Festival, coroczny festiwal hip-hopowy, który otwiera letni sezon koncertowy w Polsce. Art Bar Solutions odpowiadało za produkcję barów eventowych festiwalu: 2 kilkunastometrowych barów z pełną identyfikacją wizualną.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/before-festival-w-siedlcach/before-festival-w-siedlcach-20260619_160745.webp',
        images: ["assets/images/aktualnosci/before-festival-w-siedlcach/before-festival-w-siedlcach-20260619_160745.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Przy tej realizacji postawiliśmy na modułową konstrukcję naszych barów. Połączyliśmy <strong>14&nbsp;modułów</strong> w dwa, kilkunastometrowe bary, tworząc rozbudowaną strefę barową dopasowaną do skali wydarzenia i potrzeb festiwalowej publiczności.

Całość uzupełniła identyfikacja wizualna, która nadała barowi spójny wygląd i wpisała go w przestrzeń festiwalu.`,
        bullets: [],
        effectTitle: 'Modułowe bary eventowe od Art Bar Solutions',
        effect: `Projektujemy i produkujemy strefy barowe na festiwale, koncerty oraz wydarzenia specjalne. Dzięki modułowej konstrukcji budujemy zarówno kompaktowe stanowiska, jak i wielometrowe instalacje dopasowane do charakteru eventu.`,
        footerNote: `Planujesz festiwal lub koncert? Skontaktuj się z Art Bar Solutions i stwórz z nami strefę barową dopasowaną do skali Twojego wydarzenia.`,
      },
      {
        id: 'barber-night-s6-w',
        num: '32',
        date: '20.06.2026',
        fullDate: '20.06.2026 · Polska',
        title: 'Barber Night S6 – profesjonalna obsługa strefy barowej w Butelkowni',
        excerpt: '20 czerwca 2026 roku w warszawskiej Butelkowni (Centrum Praskie Koneser) odbyło się Barber Night S6 – największe wydarzenie dedykowane fryzjerstwu męskiemu w Polsce. Zespół Art Bar Solutions odpowiadał za kompleksową obsługę strefy barowej, wykorzystując własne moduły barowe z identyfikacją wizualną w pełni dopasowaną do klimatu imprezy.',
        s1: '20 czerwca 2026 roku w warszawskiej Butelkowni (Centrum Praskie Koneser) odbyło się Barber Night S6 – największe wydarzenie dedykowane fryzjerstwu męskiemu w Polsce. Zespół Art Bar Solutions odpowiadał za kompleksową obsługę strefy barowej, wykorzystując własne moduły barowe z identyfikacją wizualną w pełni dopasowaną do klimatu imprezy.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/barber-night-s6-w/barber-night-s6-w-Messenger_creation_CAC977C0-651F-44E1-8431-824B16646A1A.webp',
        images: ["assets/images/aktualnosci/barber-night-s6-w/barber-night-s6-w-Messenger_creation_CAC977C0-651F-44E1-8431-824B16646A1A.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Nasze bary stanowiły integralną część przestrzeni eventowej, łącząc wysoką funkcjonalność z dopracowaną oprawą wizualną. Jak zawsze, zadbaliśmy o profesjonalną obsługę barmańską i sprawny serwis, który sprostał dynamice wydarzenia oraz oczekiwaniom licznie zgromadzonych gości i uczestników.`,
        bullets: [],
        effect: `Art Bar Solutions – bary eventowe i obsługa barowa

Zapewniamy <strong>własne bary eventowe</strong>, możliwość dopasowania ich identyfikacji wizualnej oraz profesjonalną obsługę podczas wydarzeń branżowych, imprez firmowych, koncertów i festiwali. Dobieramy rozwiązania do przestrzeni, charakteru wydarzenia i potrzeb organizatora.`,
        footerNote: `Planujesz event? Skontaktuj się z Art Bar Solutions i stwórzmy strefę barową dopasowaną do Twojego wydarzenia.`,
      },
      {
        id: 'rooftop-be-about',
        num: '30',
        date: '18.06.2026',
        fullDate: '18.06.2026 · Polska',
        title: 'Letni bar na dachu: obsługa eventu firmowego z agencją Be About',
        excerpt: '18 czerwca 2026 r. razem z agencją Be About zapewniliśmy obsługę strefy barowej podczas letniego eventu firmowego na dachu budynku. Otwarta przestrzeń, widok na miasto i letnia atmosfera stworzyły wyjątkową oprawę spotkania.',
        s1: '18 czerwca 2026 r. razem z agencją Be About zapewniliśmy obsługę strefy barowej podczas letniego eventu firmowego na dachu budynku. Otwarta przestrzeń, widok na miasto i letnia atmosfera stworzyły wyjątkową oprawę spotkania.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/rooftop-be-about/rooftop-be-about-IMG20260618172838.webp',
        images: ["assets/images/aktualnosci/rooftop-be-about/rooftop-be-about-IMG20260618172838.webp"],
        hasMaterials: true,
        videoUrl: null,
        videoAspect: 608 / 1080,
        intro: `Event na dachu to inne warunki niż sala czy hala: ograniczona przestrzeń, logistyka dostaw na górę i praca pod gołym niebem. Naszym zadaniem była profesjonalna obsługa baru i sprawny serwis dla uczestników. Pracę zespołu dopasowaliśmy do przebiegu wydarzenia, tak by bar działał płynnie przez cały wieczór.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'obsługa strefy barowej<br>podczas całego eventu',
          'organizacja serwisu dopasowana<br>do&nbsp;przebiegu wydarzenia',
          'współpraca z&nbsp;agencją Be About<br>przy realizacji'
        ],
        effectTitle: 'Wsparcie dla agencji eventowych',
        effect: `Współpracujemy z agencjami eventowymi jako partner od strefy barowej. Agencja odpowiada za całość wydarzenia, a my dbamy o bar, czyli obsługę, a w razie potrzeby także produkcję zabudowy, lód i zaplecze. Zakres usług dopasowujemy do charakteru realizacji i potrzeb organizatora.`,
        footerNote: `Planujesz letni event firmowy albo szukasz partnera barowego dla swojej agencji? Skontaktuj się z nami.`,
      },
      {
        id: 'ing-silesia-beats-2026',
        num: '29',
        date: '12-13.06.2026',
        fullDate: '12-13.06.2026 · Park Śląski, Chorzów',
        title: 'ING Silesia Beats 2026: całościowa produkcja stref barowych',
        excerpt: '12 i 13 czerwca 2026 r. Park Śląski w Chorzowie po raz kolejny należał do fanów muzyki elektronicznej. Na ING Silesia Beats wystąpili m.in. Jason Derulo, Sub Zero Project oraz B-Front & DV8, a festiwal odwiedziło w sumie 30 tysięcy osób.',
        s1: '12 i 13 czerwca 2026 r. Park Śląski w Chorzowie po raz kolejny należał do fanów muzyki elektronicznej. Na ING Silesia Beats wystąpili m.in. Jason Derulo, Sub Zero Project oraz B-Front & DV8, a festiwal odwiedziło w sumie 30 tysięcy osób.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/silesia/silesia-IMG-20260612-WA0019.webp',
        images: [
          'assets/images/aktualnosci/silesia/silesia-IMG-20260612-WA0019.webp',
          'assets/images/aktualnosci/silesia/silesia-IMG-20260612-WA0034.webp',
          'assets/images/aktualnosci/silesia/silesia-IMG-20260612-WA0041.webp',
          'assets/images/aktualnosci/silesia/silesia-IMG20260611213233.webp',
          'assets/images/aktualnosci/silesia/silesia-20250618_214004.webp',
          'assets/images/aktualnosci/silesia/silesia-20250618_214235.webp'
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Drugi rok, ten sam standard</strong>

Po udanej współpracy przy edycji 2025 ponownie odpowiadaliśmy za całościową produkcję stref barowych festiwalu. Dwa dni na świeżym powietrzu, tysiące uczestników i szczyty ruchu pod scenami: w takich warunkach bar musi działać jak dobrze nastrojony mechanizm. Zadbaliśmy o każdy jego element, od konstrukcji po ostatnią kostkę lodu.`,
        bulletsTitle: 'Co dostarczyliśmy',
        bulletsSubtitle: null,
        bullets: ["<strong>Bary w identyfikacji ING</strong>", "<strong>System sprzedaży i rozliczeń</strong>", "<strong>Obsługę barową</strong>", "<strong>Logistykę i magazyn</strong>", "<strong>Lód i zatowarowanie</strong>", "<strong>Dostawy i stany magazynowe</strong>"],
        effectTitle: 'Efekt',
        effect: `Przez cały festiwal bary były jednym z głównych punktów na mapie Parku Śląskiego: miejscem spotkań, chwilą odpoczynku od tańca i szybkim uzupełnieniem sił. Sprawna obsługa bez kolejek przełożyła się na dobre doświadczenia uczestników.

### <strong>Jeden partner, cały bar</strong>

Infrastruktura, technologia, ludzie, lód i logistyka od jednego wykonawcy. Tak wygląda kompleksowa produkcja stref barowych w praktyce, edycja po edycji.`,
        footerNote: `Organizujesz festiwal lub duży event? Porozmawiajmy o Twoim barze →`,
      },
      {
        id: 'strefa-barowa-dla-firmy',
        num: '28',
        date: '23.05.2026',
        fullDate: '23.05.2026 · Polska',
        title: 'Piknik firmowy Frontex na Lotnisku Bemowo: bar z pełną obsługą',
        excerpt: '23 maja 2026 r. na Lotnisku Bemowo w Warszawie odbył się piknik firmowy Frontex. Przygotowaliśmy na nim strefę barową, od infrastruktury po serwis.',
        s1: '23 maja 2026 r. na Lotnisku Bemowo w Warszawie odbył się piknik firmowy Frontex. Przygotowaliśmy na nim strefę barową, od infrastruktury po serwis.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/strefa-barowa-dla-firmy/strefa-barowa-dla-firmy-IMG20260523204219.webp',
        images: ["assets/images/aktualnosci/strefa-barowa-dla-firmy/strefa-barowa-dla-firmy-IMG20260523204219.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Plenerowy piknik na terenie lotniska wymagał rozwiązań dopasowanych do otwartej przestrzeni i swobodnego charakteru wydarzenia. Przygotowaliśmy bar i zorganizowaliśmy obsługę tak, by uczestnicy mogli sprawnie korzystać z serwisu przez cały dzień.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'przygotowanie i&nbsp;montaż baru<br>w&nbsp;przestrzeni plenerowej',
          'kompleksowa obsługa barowa<br>podczas pikniku',
          'organizacja serwisu dopasowana<br>do&nbsp;charakteru wydarzenia i&nbsp;lokalizacji'
        ],
        effectTitle: 'Strefy barowe na eventy i pikniki firmowe',
        effect: `Produkujemy i obsługujemy bary na pikniki firmowe, imprezy integracyjne, festiwale i wydarzenia specjalne. Zapewniamy funkcjonalną infrastrukturę i profesjonalny serwis i lód z naszej fabryki.`,
        footerNote: `Planujesz piknik lub event firmowy? Skontaktuj się z nami i powierz nam produkcję oraz obsługę strefy barowej.`,
      },
      {
        id: 'circoloco-warsaw-w-muzeum',
        num: '27',
        date: '09.05.2026',
        fullDate: '09.05.2026 · Wilanów, Warszawa',
        title: 'Circoloco Warsaw w Muzeum Pałacu Króla Jana III w Wilanowie',
        excerpt: '9 maja 2026 r. w Muzeum Pałacu Króla Jana III w Wilanowie odbyło się Circoloco Warsaw. To wydarzenie kultowej marki klubowej z Ibizy, znanej z muzyki elektronicznej, wyjątkowej atmosfery i charakterystycznej oprawy wizualnej.',
        s1: '9 maja 2026 r. w Muzeum Pałacu Króla Jana III w Wilanowie odbyło się Circoloco Warsaw. To wydarzenie kultowej marki klubowej z Ibizy, znanej z muzyki elektronicznej, wyjątkowej atmosfery i charakterystycznej oprawy wizualnej.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0213.webp',
        images: ["assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0213.webp", "assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0240.webp", "assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0427.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Przy warszawskiej edycji odpowiadaliśmy za produkcję i obsługę stref barowych z indywidualną identyfikacją wizualną. Obsługiwaliśmy też strefę VIP sponsora wydarzenia, marki Moët Hennessy, oraz strefy marek Jack Daniel’s i Finlandia. Zapewniliśmy również food trucki, dzięki czemu goście mieli na miejscu pełną ofertę gastronomiczną.

### <strong>Ibiza w zabytkowej przestrzeni</strong>

Klubowa marka z Ibizy w otoczeniu królewskiej rezydencji to połączenie, które wymagało szczególnego podejścia. Infrastruktura musiała być w pełni funkcjonalna, a jednocześnie pasować do wyjątkowego charakteru miejsca i wizualnej tożsamości Circoloco.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i montaż stref barowych<br>z&nbsp;indywidualną identyfikacją wizualną',
          'obsługa barowa podczas całego wydarzenia',
          'obsługa strefy VIP sponsora, Moët Hennessy',
          'obsługa stref marek Jack Daniel’s i Finlandia',
          'organizacja food trucków<br>i&nbsp;zaplecza gastronomicznego'
        ],
        effect: `Połączenie produkcji zabudowy, obsługi barowej, stref marek i gastronomii wymagało sprawnej koordynacji wielu elementów, a dla organizatora oznaczało jednego partnera zamiast kilku podwykonawców.`,
        footerNote: `Planujesz wydarzenie i szukasz partnera do kompleksowej produkcji stref barowych? Skontaktuj się z Art Bar Solutions.`,
      },
      {
        id: 'xii-festiwal-whisky-sopot',
        num: '26',
        date: '03.2026',
        fullDate: '03.2026 · Polska',
        title: 'Art Bar Solutions wygrywa przetarg na kompleksową produkcję festiwalu whisky dla United Beverages',
        excerpt: 'W marcu 2026 r. wygraliśmy przetarg na kompleksową produkcję festiwalu whisky dla marki United Beverages. To ważny moment dla naszej firmy: po latach specjalizacji w strefach barowych wchodzimy w nowy etap, czyli produkcję całych festiwali.',
        s1: 'W marcu 2026 r. wygraliśmy przetarg na kompleksową produkcję festiwalu whisky dla marki United Beverages. To ważny moment dla naszej firmy: po latach specjalizacji w strefach barowych wchodzimy w nowy etap, czyli produkcję całych festiwali.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-01.webp',
        images: [
          'assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-01.webp',
          'assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-02.webp'
        ],
        hasMaterials: true,
        videoUrl: 'https://youtu.be/BMKQOR0YM6E',
        intro: `### <strong>Od pierwszego projektu po realizację na miejscu</strong>

W tym projekcie odpowiadamy za wszystko. Przygotowujemy koncepcję i projekty przestrzeni, prowadzimy marketing wydarzenia, budujemy infrastrukturę festiwalu, w tym namioty, scenę i zaplecze, a na koniec realizujemy całe wydarzenie na miejscu.

Festiwal ma formułę targów branży whisky, dlatego jego ważną częścią są bary dla wystawców. Pełnią one rolę stoisk: to miejsca degustacji, prezentacji marek i rozmów z gośćmi. Tu nasze doświadczenie w produkcji barów eventowych przekłada się bezpośrednio na jakość całego festiwalu.

### <strong>Wirtualny spacer po festiwalu</strong>

Jeszcze na etapie projektowym przygotowaliśmy wirtualny spacer, który pozwala przejść przez teren festiwalu i zobaczyć układ przestrzeni, scenę oraz stoiska wystawców, zanim wydarzenie powstanie w rzeczywistości.`,
        bullets: [],
        effectTitle: 'Kolejny krok w rozwoju Art Bar Solutions',
        effect: `Wygrany przetarg potwierdza nasze kompetencje w produkcji wydarzeń, planowaniu infrastruktury i koordynacji wielu elementów jednocześnie. To dla nas nie tylko sukces, ale też zobowiązanie. Dziękujemy United Beverages za zaufanie.`,
        footerNote: `Planujesz festiwal, targi lub duże wydarzenie marki? Skontaktuj się z nami. Zajmiemy się wszystkim, od pierwszego projektu po finalną produkcję na miejscu.`,
      },
      {
        id: 'sikelia-di-terrazzino-w',
        num: '25',
        date: '28.02.2026',
        fullDate: '28.02.2026 · PKiN, Warszawa',
        title: 'Sikelia di Terrazzino w PKiN w Warszawie',
        excerpt: '28 lutego 2026 r. w Pałacu Kultury i Nauki w Warszawie odbył się Sikelia di Terrazzino International ProAm Cup 2026, międzynarodowy turniej tańca w formule Pro-Am. Organizatorem było studio tańca Stefano Terrazzino Mała Sicilia. Wydarzenie połączyło profesjonalny taniec z pasją amatorów: sportową rywalizację z artystycznymi występami.',
        s1: '28 lutego 2026 r. w Pałacu Kultury i Nauki w Warszawie odbył się Sikelia di Terrazzino International ProAm Cup 2026, międzynarodowy turniej tańca w formule Pro-Am. Organizatorem było studio tańca Stefano Terrazzino Mała Sicilia. Wydarzenie połączyło profesjonalny taniec z pasją amatorów: sportową rywalizację z artystycznymi występami.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228105405.webp',
        images: ["assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228105405.webp", "assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228105415.webp", "assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228121314.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Jako partner wydarzenia odpowiadaliśmy za produkcję i obsługę strefy barowej. Przygotowaliśmy funkcjonalny bar, a serwis dopasowaliśmy do harmonogramu turnieju, tak by goście i uczestnicy mogli skorzystać z baru w przerwach między występami.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i montaż baru',
          'obsługa barowa podczas całego wydarzenia',
          'serwis dopasowany<br>do&nbsp;harmonogramu turnieju'
        ],
        effect: `Produkujemy i obsługujemy bary na wydarzeniach biznesowych, galach, turniejach i imprezach specjalnych. Łączymy funkcjonalną zabudowę z profesjonalną obsługą, a rozwiązania dopasowujemy do przestrzeni, skali wydarzenia i potrzeb organizatora.`,
        footerNote: `Planujesz wydarzenie i szukasz sprawdzonego partnera do realizacji stref barowych? Skontaktuj się z Art Bar Solutions.`,
      },
      {
        id: 'ark-korolova-w-hali',
        num: '24',
        date: '13.02.2026',
        fullDate: '13.02.2026 · EXPO XXI, Warszawa',
        title: 'ARK Korolova w hali EXPO w Warszawie',
        excerpt: '13 lutego 2026 r. ponownie pracowaliśmy z agencją Winiary Bookings przy wydarzeniu z cyklu ARK. Tym razem headlinerką wieczoru była KOROLOVA, artystka znana z setów na pograniczu melodic house i techno.',
        s1: '13 lutego 2026 r. ponownie pracowaliśmy z agencją Winiary Bookings przy wydarzeniu z cyklu ARK. Tym razem headlinerką wieczoru była KOROLOVA, artystka znana z setów na pograniczu melodic house i techno.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213205038.webp',
        images: [
          "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213150056.webp",
          "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213205038.webp",
          "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213214542.webp",
          "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213204912.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Odpowiadaliśmy za obsługę stref barowych: organizację serwisu i płynne działanie barów przez całą imprezę, tak by goście mogli skupić się na muzyce.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;obsługa stref barowych<br>podczas całego wydarzenia',
          'organizacja serwisu dopasowana<br>do&nbsp;klubowego formatu imprezy'
        ],
        effectTitle: 'Stała współpraca przy cyklu ARK',
        effect: `To nasza kolejna realizacja z Winiary Bookings po ARK: The Blaze i koncercie Żabsona w EXPO XXI. Regularna współpraca przy wydarzeniach z cyklu ARK pokazuje, że organizatorzy imprez muzycznych mogą na nas liczyć edycja po edycji.

Wspieramy organizatorów koncertów i eventów muzycznych, zapewniając obsługę barową dopasowaną do charakteru wydarzenia, a w razie potrzeby także produkcję barów i infrastrukturę.`,
        footerNote: `Organizujesz koncert lub event muzyczny? Skontaktuj się z nami, a zadbamy o sprawną obsługę stref barowych podczas Twojego wydarzenia.`,
      },
      {
        id: 'udzial-w-targach-fbe',
        num: '23',
        date: '14.01.2026',
        fullDate: '14.01.2026 · EXPO XXI, Warszawa',
        title: 'Udział w Targach FBE w EXPO XXI w Warszawie',
        excerpt: '14 stycznia 2026 r. spotkaliśmy się z branżą podczas Forum Branży Eventowej w EXPO XXI w Warszawie. Był to intensywny dzień, wypełniony rozmowami biznesowymi, nowymi kontaktami i wymianą pomysłów.',
        s1: '14 stycznia 2026 r. spotkaliśmy się z branżą podczas Forum Branży Eventowej w EXPO XXI w Warszawie. Był to intensywny dzień, wypełniony rozmowami biznesowymi, nowymi kontaktami i wymianą pomysłów.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-309A8053.webp',
        images: [
          "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-309A8053.webp",
          "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-309A8083.webp",
          "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-3S8A0127.webp",
          "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-3S8A0644.webp",
          "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-IMG_0064.webp"
        ],
        hasMaterials: true,
        videoUrl: 'https://youtu.be/bY3QM-P_APk',
        intro: `Na FBE 2026 pokazaliśmy naszą ofertę barową w połączeniu ze strefą coworkingową. Wysokie stoły, krzesła i zieleń stworzyły przestrzeń, w której łatwo było usiąść, porozmawiać i nawiązać nowe relacje. Przez cały dzień nasi barmani serwowali gościom kawę i napoje.`,
        bulletsTitle: 'Co pokazaliśmy na stoisku',
        bulletsSubtitle: null,
        bullets: [
          'bar z&nbsp;obsługą barmańską połączony ze&nbsp;strefą coworkingową,<br>czyli miejsce na&nbsp;spotkania i&nbsp;rozmowy przy kawie',
          'produkcję barów eventowych<br>i&nbsp;stref barowych',
          'indywidualną identyfikację wizualną<br>i&nbsp;branding barów',
          'infrastrukturę dla imprez masowych,<br>od&nbsp;planowania punktów po&nbsp;zaplecze organizacyjne'
        ],
        effect: `Duży ruch, mnóstwo spotkań i konkretne rozmowy o przyszłych projektach: tak zapamiętamy tegoroczne Forum. Rozmawialiśmy o potrzebach organizatorów, naszych możliwościach produkcyjnych i rozwiązaniach, które sprawdzają się przy dużych wydarzeniach.

Jedno widać coraz wyraźniej: strefa barowa to nie tylko zaplecze gastronomiczne, ale ważny element dobrze zaprojektowanego eventu. Dlatego łączymy ofertę barową, aranżację przestrzeni i zaplecze produkcyjne w jedną, spójną realizację.

Dziękujemy za wszystkie rozmowy, feedback i nowe kontakty. Cieszymy się, że tak licznie odwiedziliście naszą strefę!`,
        footerNote: `Planujesz targi, konferencję, event firmowy lub wydarzenie promujące markę? Możemy przejąć realizację strefy barowej od koncepcji i aranżacji po produkcję i przygotowanie przestrzeni. Skontaktuj się z nami i porozmawiajmy o Twoim kolejnym evencie.`,
      },
      {
        id: 'impreza-sylwestrowa-festivaland-w',
        num: '22',
        date: '31.12.2025',
        fullDate: '31.12.2025 · EXPO XXI, Warszawa',
        title: 'Festivaland 2025: 65 metrów baru i kompleksowa realizacja na Sylwestra w EXPO XXI',
        excerpt: '31 grudnia 2025 r. w hali EXPO XXI w Warszawie odbył się Festivaland, sylwestrowe wydarzenie dla około 5000 uczestników. To kolejny Sylwester, który realizowaliśmy z Danielem Majewskim. Odpowiadaliśmy za kompleksową produkcję i obsługę stref barowych oraz za szatnię.',
        s1: '31 grudnia 2025 r. w hali EXPO XXI w Warszawie odbył się Festivaland, sylwestrowe wydarzenie dla około 5000 uczestników. To kolejny Sylwester, który realizowaliśmy z Danielem Majewskim. Odpowiadaliśmy za kompleksową produkcję i obsługę stref barowych oraz za szatnię.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-1.webp',
        images: ["assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-1.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-2.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-3.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-4.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-5.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-6.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-7.webp", "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-8.webp"],
        hasMaterials: true,
        videoUrl: 'https://www.youtube.com/watch?v=sqdEYVROsgw',
        intro: `### <strong>65 metrów baru, 40 barmanów i blisko 100 osób przy produkcji</strong>

Sercem realizacji był jeden wielki bar o długości 65 metrów, przy którym pracowało 40 barmanów. Przy produkcji i przygotowaniu stref barowych pracowało blisko 100 osób. Przy takiej skali kluczowe były precyzyjna koordynacja zespołów, logistyka i dobrze zaplanowana infrastruktura, bo tylko tak tysiące gości mogły zostać sprawnie obsłużone w noc sylwestrową.

### <strong>Spójna identyfikacja wizualna</strong>

Bary, regały i menu otrzymały indywidualną identyfikację wizualną zgodną z wizją organizatora. Podświetlane elementy zabudowy eksponowały branding i budowały efekt wizualny w przestrzeni hali.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;montaż<br>65-metrowego baru',
          'identyfikacja wizualna<br>barów, regałów i&nbsp;menu',
          'podświetlenie elementów<br>zabudowy',
          'obsługa barowa: 40 barmanów',
          'organizacja i&nbsp;obsługa szatni<br>dla 5000 uczestników'
        ],
        effectTitle: 'Kompleksowa obsługa dużych eventów',
        effect: `Festivaland pokazuje, jak wygląda realizacja z jednej ręki: produkcja barów, personalizowana zabudowa, profesjonalna obsługa barmańska i zaplecze organizacyjne. Wspieramy organizatorów koncertów, festiwali i imprez masowych, dopasowując rozwiązania do skali wydarzenia i charakteru marki.`,
        footerNote: `Planujesz event dla kilku tysięcy uczestników? Skontaktuj się z nami, a przygotujemy infrastrukturę barową i obsługę dopasowaną do potrzeb Twojego wydarzenia.`,
      },
      {
        id: 'koncert-zabson-hollywood-smile',
        num: '21',
        date: '21.12.2025',
        fullDate: '21.12.2025 · EXPO XXI, Warszawa',
        title: 'Koncert Żabson - Hollywood Smile w hali EXPO w Warszawie',
        excerpt: '21 grudnia 2025 r., zaledwie dwa dni po ARK: The Blaze, ponownie pracowaliśmy z agencją Winiary Bookings. Tym razem w halach EXPO XXI w Warszawie odbył się koncert Żabson – Hollywood Smile X-Perience – Daj To Jeszcze Raz, wielki finał 10-lecia kariery artysty, który zgromadził 5 tysięcy uczestników.',
        s1: '21 grudnia 2025 r., zaledwie dwa dni po ARK: The Blaze, ponownie pracowaliśmy z agencją Winiary Bookings. Tym razem w halach EXPO XXI w Warszawie odbył się koncert Żabson – Hollywood Smile X-Perience – Daj To Jeszcze Raz, wielki finał 10-lecia kariery artysty, który zgromadził 5 tysięcy uczestników.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/koncert-zabson-hollywood-smile/koncert-zabson-hollywood-smile-ZABSON_GOING_1000x1000_TOUR.webp',
        images: ["assets/images/aktualnosci/koncert-zabson-hollywood-smile/koncert-zabson-hollywood-smile-ZABSON_GOING_1000x1000_TOUR.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Wydarzenie składało się z trzech setów muzycznych pokazujących różne etapy twórczości Żabsona oraz występów gości specjalnych, w tym reaktywacji Chillwagonu.

Wykorzystaliśmy infrastrukturę barową przygotowaną dwa dni wcześniej na ARK: The Blaze i dostosowaliśmy ją do hip-hopowego charakteru koncertu oraz potrzeb uczestników.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'adaptacja stref barowych po&nbsp;poprzednim wydarzeniu<br>w&nbsp;ciągu dwóch dni',
          'dopasowanie infrastruktury<br>do&nbsp;formatu koncertu i&nbsp;5 tys. uczestników',
          'obsługa stref barowych podczas wydarzenia'
        ],
        effectTitle: 'Sprawna realizacja dzięki przemyślanej infrastrukturze',
        effect: `Dwa wydarzenia o różnym charakterze, po 5 tysięcy uczestników i tylko dwa dni przerwy. To dobry przykład, jak dobrze zaplanowana infrastruktura barowa usprawnia obsługę dużych eventów i pozwala oszczędzić organizatorowi czas i koszty.

Produkujemy i przygotowujemy strefy barowe na koncerty, imprezy masowe i wydarzenia specjalne. Dbamy o funkcjonalność, logistykę i dopasowanie rozwiązań do wymagań organizatora.`,
        footerNote: `Planujesz koncert lub event na dużą skalę? Skontaktuj się z nami i porozmawiajmy o infrastrukturze barowej dla Twojego wydarzenia.`,
      },
      {
        id: 'ark-the-blaze-w',
        num: '20',
        date: '19.12.2025',
        fullDate: '19.12.2025 · EXPO XXI, Warszawa',
        title: 'ARK The Blaze w hali EXPO w Warszawie',
        excerpt: '19 grudnia 2025 r. w hali EXPO XXI w Warszawie odbyło się ARK: The Blaze, wydarzenie organizowane przez agencję Winiary Bookings, które zgromadziło 5 tysięcy uczestników. Odpowiadaliśmy za produkcję wszystkich stref barowych.',
        s1: '19 grudnia 2025 r. w hali EXPO XXI w Warszawie odbyło się ARK: The Blaze, wydarzenie organizowane przez agencję Winiary Bookings, które zgromadziło 5 tysięcy uczestników. Odpowiadaliśmy za produkcję wszystkich stref barowych.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0745.webp',
        images: [
          "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0745.webp",
          "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0793.webp",
          "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0798.webp",
          "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0802.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Przy imprezie masowej tej skali kluczowe jest przygotowanie infrastruktury: przemyślane rozmieszczenie punktów, dopasowanie ich do układu hali i sprawne rozładowanie ruchu w szczytowych momentach.

Strefy barowe podzieliliśmy według funkcji. Punkty w głównej przestrzeni sprzedawały napoje o zawartości alkoholu do 3,5%, a w wydzielonej strefie działał bar z mocniejszymi alkoholami. Taki podział pozwolił dopasować obsługę do układu wydarzenia i potrzeb uczestników.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;montaż stref barowych<br>dla 5 tys. uczestników',
          'zaplanowanie rozmieszczenia punktów<br>w&nbsp;przestrzeni hali',
          'punkty sprzedaży napojów<br>do 3,5% alkoholu',
          'bar z&nbsp;mocnymi alkoholami<br>w&nbsp;wydzielonej strefie'
        ],
        effectTitle: 'Produkcja barów na duże wydarzenia',
        effect: `Przygotowujemy infrastrukturę barową na imprezy masowe, koncerty i festiwale. Planujemy rozmieszczenie punktów, produkujemy zabudowę i dopasowujemy całość do skali wydarzenia, układu przestrzeni i wymogów organizatora.`,
        footerNote: `Planujesz event dla tysięcy uczestników? Skontaktuj się z nami, a przygotujemy infrastrukturę barową dopasowaną do formatu Twojego wydarzenia.`,
      },
      {
        id: 'koncert-coma-vip-na',
        num: '19',
        date: '07.12.2025',
        fullDate: '07.12.2025 · TAURON Arena Kraków',
        title: 'Koncert Coma VIP na Tauron Arena Kraków',
        excerpt: '7 grudnia 2025 r. w TAURON Arenie Kraków zespół Coma zagrał finałowy koncert trasy „COMA RE-START: Gra o Wszystko”. Odpowiadaliśmy za strefę barową VIP, od zabudowy po serwis.',
        s1: '7 grudnia 2025 r. w TAURON Arenie Kraków zespół Coma zagrał finałowy koncert trasy „COMA RE-START: Gra o Wszystko”. Odpowiadaliśmy za strefę barową VIP, od zabudowy po serwis.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/koncert-coma-vip-na/koncert-coma-vip-na-IMG20251207163347.webp',
        images: [
          "assets/images/aktualnosci/koncert-coma-vip-na/koncert-coma-vip-na-IMG20251207163347.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Do strefy VIP dostarczyliśmy nasze bary z indywidualną identyfikacją wizualną, przygotowane specjalnie na tę realizację. Zadbaliśmy, by zabudowa była funkcjonalna i spójna z estetyką przestrzeni, a profesjonalna obsługa barowa zapewniła gościom VIP sprawny serwis przez cały wieczór finału trasy.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'bary z indywidualną identyfikacją wizualną',
          'dopasowanie zabudowy<br>do&nbsp;estetyki strefy VIP',
          'profesjonalna obsługa barowa<br>podczas koncertu'
        ],
        effectTitle: 'Bary eventowe i obsługa stref VIP',
        effect: `Realizujemy strefy barowe na koncertach, festiwalach i eventach specjalnych. Zapewniamy bary z brandingiem, produkcję zabudowy i profesjonalną obsługę, a zakres usług dopasowujemy do skali wydarzenia i potrzeb organizatora.`,
        footerNote: `Planujesz koncert lub event ze strefą VIP? Skontaktuj się z nami, a przygotujemy rozwiązanie, które połączy funkcjonalność z identyfikacją wizualną Twojej marki.`,
      },
      {
        id: 'secretos-daniela-majewskiego-w',
        num: '18',
        date: '13.11.2025',
        fullDate: '13.11.2025 · PKiN, Warszawa',
        title: 'Secretos Rave 2025: strefa barowa w Pałacu Kultury i Nauki',
        excerpt: '13 listopada 2025 r. odpowiadaliśmy za obsługę strefy barowej podczas Secretos Rave w Pałacu Kultury i Nauki w Warszawie. Organizatorem wydarzenia był Daniel Majewski.',
        s1: '13 listopada 2025 r. odpowiadaliśmy za obsługę strefy barowej podczas Secretos Rave w Pałacu Kultury i Nauki w Warszawie. Organizatorem wydarzenia był Daniel Majewski.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-589739223_829103300046156_738340979324061415_n.webp',
        images: [
          "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-589739223_829103300046156_738340979324061415_n.webp",
          "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-589752194_829103290046157_1348093356004804902_n.webp",
          "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-591408729_829103306712822_2508272238526593308_n.webp",
          "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia Photo_3040.webp",
          "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia Photo_3106.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Secretos Rave przeniósł muzykę elektroniczną i klubową atmosferę do jednego z najbardziej rozpoznawalnych budynków w Polsce. Wieczorny format i nietypowa lokalizacja stworzyły przestrzeń, w której zabawa i spotkania przy muzyce trwały do późnych godzin.

Na takim evencie bar musi działać bez przestojów, zwłaszcza w momentach największego ruchu. Naszym zadaniem było zapewnienie płynnego serwisu przez cały wieczór, tak by goście mogli skupić się na muzyce.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'obsługa strefy barowej<br>podczas całego wydarzenia',
          'serwis dopasowany<br>do&nbsp;klubowego formatu i&nbsp;natężenia ruchu'
        ],
        effectTitle: 'Obsługa barowa na koncerty i imprezy klubowe',
        effect: `Wspieramy organizatorów koncertów, imprez klubowych i eventów specjalnych. Zapewniamy profesjonalną obsługę barową, a jeśli trzeba, także produkcję barów dopasowanych do charakteru wydarzenia.`,
        footerNote: `Planujesz event i szukasz sprawdzonej obsługi strefy barowej? Skontaktuj się z nami.`,
      },
      {
        id: '30-lecie-impel-zig',
        num: '17',
        date: '20.11.2025',
        fullDate: '20.11.2025 · Polska',
        title: '30-lecie Impel ZIG Wrocław',
        excerpt: '20 listopada 2025 r. na terenie Portu Lotniczego Wrocław odbył się jubileusz 30-lecia Zachodniej Izby Gospodarczej. Odpowiadaliśmy za strefę barową wydarzenia, od zabudowy po serwis.',
        s1: '20 listopada 2025 r. na terenie Portu Lotniczego Wrocław odbył się jubileusz 30-lecia Zachodniej Izby Gospodarczej. Odpowiadaliśmy za strefę barową wydarzenia, od zabudowy po serwis.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-IMG-20251120-WA0000.webp',
        images: ["assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-IMG-20251120-WA0000.webp", "assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-IMG-20251120-WA0004.webp", "assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-Kopia IMG-20251120-WA0002.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: ``,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;montaż baru<br>ze&nbsp;spersonalizowaną zabudową',
          'indywidualna identyfikacja wizualna<br>dopasowana do&nbsp;jubileuszu',
          'obsługa serwisu barowego<br>podczas wydarzenia'
        ],
        effectTitle: 'Bary na eventy firmowe i jubileusze',
        effect: `Na uroczystość przygotowaliśmy bar z indywidualną identyfikacją wizualną, zaprojektowaną z myślą o jubileuszowym charakterze wieczoru. Tym razem nie skończyło się na produkcji: zapewniliśmy też profesjonalną obsługę barową, więc goście mieli do dyspozycji kompletną strefę, przygotowaną i prowadzoną przez jeden zespół.

Produkujemy bary i zapewniamy obsługę barową na eventy firmowe, gale i jubileusze. Każdą realizację dopasowujemy do przestrzeni, formatu wydarzenia i identyfikacji wizualnej klienta.`,
        footerNote: `Planujesz event firmowy? Skontaktuj się z nami, a przygotujemy bar dopasowany do Twojego wydarzenia.`,
      },
      {
        id: 'strefa-barowa-mocti',
        num: '16',
        date: '21.10.2025',
        fullDate: '21.10.2025 · Polska',
        title: 'Bary Mocti na gali Kobieta Roku Glamour 2025',
        excerpt: '21 października 2025 r. w Nowym Teatrze w Warszawie odbyła się gala plebiscytu Kobieta Roku Glamour 2025. Na tę okazję przygotowaliśmy bary dla marki napojów Mocti.',
        s1: '21 października 2025 r. w Nowym Teatrze w Warszawie odbyła się gala plebiscytu Kobieta Roku Glamour 2025. Na tę okazję przygotowaliśmy bary dla marki napojów Mocti.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-IMG_0145.webp',
        images: ["assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-IMG_0145.webp", "assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-Kopia IMG_0154.webp", "assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-Kopia MOCTI_PREV_LUDZIE_3.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Na gali tej rangi bar to nie tylko punkt serwowania napojów, ale też miejsce, w którym goście bezpośrednio spotykają się z marką. Dlatego zadbaliśmy, by zabudowa była funkcjonalna, estetyczna i spójnie wpisywała się zarówno w charakter wydarzenia, jak i w identyfikację Mocti.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;montaż barów<br>dla marki Mocti',
          'dopasowanie zabudowy do&nbsp;przestrzeni Nowego Teatru<br>i&nbsp;charakteru gali',
          'ekspozycja identyfikacji wizualnej<br>marki',
          'dopracowanie estetyki i detali'
        ],
        effectTitle: 'Bary na gale i eventy marek',
        effect: `Produkujemy strefy barowe na gale, eventy firmowe, premiery produktów i akcje promocyjne. Łączymy funkcjonalną zabudowę z identyfikacją wizualną marki, a każdy bar dopasowujemy do przestrzeni, formatu wydarzenia i potrzeb klienta.`,
        footerNote: `Planujesz event i szukasz barów, które podkreślą charakter Twojej marki? Skontaktuj się z nami, a przygotujemy rozwiązanie dopasowane do Twojego wydarzenia.`,
      },
      {
        id: 'festiwal-wisloujscie-2025',
        num: '15',
        date: '22-24.08.2025',
        fullDate: '22-24.08.2025 · Twierdza Wisłoujście, Gdańsk',
        title: 'Wisłoujście Festival 2025: wszystkie strefy barowe w naszych rękach',
        excerpt: 'W dniach 22–24 sierpnia 2025 r. ponownie odpowiadaliśmy za produkcję wszystkich stref barowych na Wisłoujście Festival w Gdańsku, jednym z najbardziej charakterystycznych festiwali muzyki elektronicznej w Polsce.',
        s1: 'W dniach 22–24 sierpnia 2025 r. ponownie odpowiadaliśmy za produkcję wszystkich stref barowych na Wisłoujście Festival w Gdańsku, jednym z najbardziej charakterystycznych festiwali muzyki elektronicznej w Polsce.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250821153658.webp',
        images: [
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250821153658.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250821155643.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250822133307.webp",
          "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-DJI_20250820_183034_816.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Festiwal odbywa się w zabytkowej Twierdzy Wisłoujście i łączy muzykę elektroniczną z artystyczną scenografią oraz rozbudowanymi projektami świetlnymi. W takiej przestrzeni bar musi być nie tylko sprawnym punktem obsługi gości, ale też częścią scenografii.`,
        bulletsTitle: 'Zakres realizacji',
        bulletsSubtitle: null,
        bullets: [
          'produkcja i&nbsp;montaż zabudowy<br>wszystkich stref barowych',
          'identyfikacja wizualna barów,<br>spójna z&nbsp;charakterem wydarzenia i&nbsp;wyróżniająca poszczególne strefy',
          'podświetlenie LED, które podkreślało formę zabudowy<br>i&nbsp;eksponowało branding',
          'dopracowanie wyglądu i&nbsp;detali<br>na każdym etapie'
        ],
        effectTitle: 'Produkcja barów na festiwale',
        effect: `Po zmroku bary współgrały ze świetlną oprawą festiwalu i stawały się jednym z jej elementów.

Kolejna wspólna edycja potwierdza, że przy wydarzeniach tej skali liczy się jednocześnie sprawna produkcja i spójny efekt wizualny. Dziękujemy organizatorom za zaufanie.`,
        footerNote: `Planujesz festiwal lub wydarzenie plenerowe? Skontaktuj się z nami, a zaprojektujemy i wyprodukujemy strefy barowe dopasowane do Twojego wydarzenia.`,
      },
      {
        id: 'strefa-planteray-na-festiwalu',
        num: '14',
        date: '22-23.08.2025',
        fullDate: '22-23.08.2025 · Hipodrom Sopot',
        title: 'Planteray Rum na Festiwalu Whisky w Sopocie',
        excerpt: '20 sierpnia 2025 roku rozpoczęliśmy montaż ostatniego przystanku letniej trasy Planteray Rum. Tym razem nasza realizacja przeniosła się do Sopotu, na teren Hipodromu, gdzie odbyła się kolejna edycja Festiwalu Whisky organizowanego przez United Beverages. Po realizacjach na Salt Wave Festival w Jastarni i konwencie Better Bar w Krakowie był to finał intensywnego sezonu wydarzeń z marką Planteray Rum.',
        s1: '20 sierpnia 2025 roku rozpoczęliśmy montaż ostatniego przystanku letniej trasy Planteray Rum. Tym razem nasza realizacja przeniosła się do Sopotu, na teren Hipodromu, gdzie odbyła się kolejna edycja Festiwalu Whisky organizowanego przez United Beverages. Po realizacjach na Salt Wave Festival w Jastarni i konwencie Better Bar w Krakowie był to finał intensywnego sezonu wydarzeń z marką Planteray Rum.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-1.webp',
        images: ["assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-1.webp", "assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-2.webp", "assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-3.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: ``,
        bullets: [],
        effect: `Finał w <strong>Sopocie</strong> zamknął serię realizacji, w których odpowiadaliśmy za produkcję strefy barowej <strong>Planteray Rum</strong> na różnych wydarzeniach. Od nadmorskiego festiwalu, przez branżowy konwent, po Festiwal Whisky każda z realizacji wymagała dopracowanej logistyki i zespołu, który musiał zmierzyć się z unikalnymi wyzwaniami w zupełnie różnych lokalizacjach i warunkach.`,
        footerNote: `Planujesz strefę barową dla swojej marki? Skontaktuj się z Art Bar Solutions i porozmawiajmy o realizacji dopasowanej do Twojego wydarzenia.`,
      },
      {
        id: 'neptun-calling-w-klubie',
        num: '13',
        date: '15.08.2025',
        fullDate: '15.08.2025 · Klub Przyjaźń, Warszawa',
        title: 'Neptun Calling – 15.08.2025 | podwodny świat imprez tematycznych Art Bar Solutions',
        excerpt: 'Muzyka elektroniczna, hipnotyzujące światło i scenografia inspirowana tajemnicami oceanu. 15 sierpnia 2025 roku w klubie Przyjaźń zrealizowaliśmy kolejną odsłonę imprez tematycznych. Tym razem uczestnicy wkroczyli do świata Neptuna, gdzie podwodna estetyka spotkała się z energią klubowej nocy.',
        s1: 'Muzyka elektroniczna, hipnotyzujące światło i scenografia inspirowana tajemnicami oceanu. 15 sierpnia 2025 roku w klubie Przyjaźń zrealizowaliśmy kolejną odsłonę imprez tematycznych. Tym razem uczestnicy wkroczyli do świata Neptuna, gdzie podwodna estetyka spotkała się z energią klubowej nocy.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250815201330.webp',
        images: [
          "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250815201330.webp",
          "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250815211914.webp",
          "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250816013242.webp",
          "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250816020922.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `<strong>Neptun Calling</strong> to wydarzenie, w którym morska mitologia, autorskie dekoracje i performance taneczny stworzyły niepowtarzalny klimat. Podwodne inspiracje, świetlne meduzy i elektroniczne brzmienia połączyły się w spójną oprawę, zmieniając przestrzeń klubu <strong>Przyjaźń</strong> w tajemniczą, oceaniczną krainę.`,
        bullets: [],
        effectTitle: 'Koncepcje kreatywne i produkcja eventów',
        effect: `Za muzyczną stronę wydarzenia odpowiadali <strong>Krizzy</strong>, <strong>Mi_os</strong>, <strong>Meskalino</strong> i <strong>Glasse</strong>, którzy dostarczyli dźwięków idealnie wpisujących się w hipnotyczny charakter imprezy.

<strong>Neptun Calling</strong> to kolejny przykład naszego podejścia do produkcji eventów – kreatywnego, kompleksowego i opartego na autorskich rozwiązaniach.`,
        footerNote: `Planujesz wydarzenie, które ma przyciągać nie tylko programem, ale również wyjątkową oprawą? Art Bar Solutions tworzy koncepcje kreatywne i realizuje eventy, które wyróżniają się charakterem. Skontaktuj się z nami i stwórzmy razem coś nieoczywistego.`,
      },
      {
        id: 'better-bar-show-w',
        num: '12',
        date: '04.08.2025',
        fullDate: '04.08.2025 · Polska',
        title: 'Z Jastarni do Krakowa – Planteray Rum na Better Bar 2025',
        excerpt: 'Po intensywnym weekendzie na Salt Wave Festival w Jastarni ruszyliśmy prosto do Krakowa. Prawie 12 godzin w trasie, a już 4 sierpnia 2025 roku rozpoczęliśmy montaż strefy barowej Planteray Rum na Better Bar – branżowym konwencie skupiającym profesjonalistów z całej Polski. To kolejna realizacja, która wymagała sprawnej logistyki, szybkiego działania i dobrej koordynacji zespołu.',
        s1: 'Po intensywnym weekendzie na Salt Wave Festival w Jastarni ruszyliśmy prosto do Krakowa. Prawie 12 godzin w trasie, a już 4 sierpnia 2025 roku rozpoczęliśmy montaż strefy barowej Planteray Rum na Better Bar – branżowym konwencie skupiającym profesjonalistów z całej Polski. To kolejna realizacja, która wymagała sprawnej logistyki, szybkiego działania i dobrej koordynacji zespołu.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/better-bar-show-w/better-bar-show-w-IMG20250804202938 (1).webp',
        images: ["assets/images/aktualnosci/better-bar-show-w/better-bar-show-w-IMG20250804202938 (1).webp", "assets/images/aktualnosci/better-bar-show-w/better-bar-show-w-IMG20250804203015 (1).webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `<strong>Better Bar</strong>, organizowany w krakowskich <strong>Fortach Kleparz</strong>, gromadzi barmanów, marki alkoholowe i dostawców rozwiązań dla gastronomii. To przestrzeń wymiany doświadczeń, prezentacji produktów oraz poznawania trendów w miksologii i kulturze koktajlowej.`,
        bullets: [],
        effect: `Strefa <strong>Planteray Rum</strong> przyciągała uwagę tropikalną estetyką i charakterystyczną identyfikacją marki. Jej produkcja i montaż były kolejnym etapem intensywnego harmonogramu realizacyjnego. Strefa stworzyła miejsce do prezentacji marki, degustacji koktajli i spotkań z przedstawicielami branży barowej.

<strong>Art Bar Solutions</strong> specjalizuje się w produkcji stref barowych na festiwale, konwenty i eventy marek. Łączymy funkcjonalną infrastrukturę z dopracowaną scenografią i identyfikacją wizualną, dbając zarówno o efekt końcowy, jak i sprawną realizację.`,
        footerNote: `Planujesz strefę barową na festiwal, targi lub wydarzenie branżowe? Skontaktuj się z Art Bar Solutions – przygotujemy przestrzeń dopasowaną do Twojej marki i charakteru eventu.`,
      },
      {
        id: 'strefa-barowa-planteray-na',
        num: '11',
        date: '31.07.2025',
        fullDate: '31.07.2025 · Polska',
        title: 'Start trasy festiwalowej z Planteray Rum – Salt Wave Festival, Jastarnia',
        excerpt: 'Dla United Beverages i marki Planteray Rum zrealizowaliśmy produkcję strefy barowej inspirowanej karaibskimi barami. Pierwszym przystankiem festiwalowej trasy Planteray był wyjątkowy Salt Wave Festival w Jastarni, który odbył się w dniach 31 lipca – 1 sierpnia 2025 roku na Półwyspie Helskim na malowniczym terenie nadmorskiego lotniska.',
        s1: 'Dla United Beverages i marki Planteray Rum zrealizowaliśmy produkcję strefy barowej inspirowanej karaibskimi barami. Pierwszym przystankiem festiwalowej trasy Planteray był wyjątkowy Salt Wave Festival w Jastarni, który odbył się w dniach 31 lipca – 1 sierpnia 2025 roku na Półwyspie Helskim na malowniczym terenie nadmorskiego lotniska.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731143759.webp',
        images: [
          "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731143759.webp",
          "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731172705.webp",
          "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731172914.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: ``,
        bullets: [],
        effect: `<strong>Salt Wave</strong> to jeden z najbardziej klimatycznych festiwali w Polsce. Połączenie wyjątkowej lokalizacji przy Zatoce Puckiej z line-upem prezentującym muzykę alternatywną, indie i elektroniczną tworzy niepowtarzalną atmosferę. To wydarzenie, które przyciąga nie tylko fanów muzyki, ale też miłośników nadmorskich wakacji i unikalnego festiwalowego stylu życia.

Na terenie festiwalu stanęła nasza <strong>strefa barowa Planteray Rum</strong> – inspirowana klimatem karaibskich plaż. Bambusowe konstrukcje, dach ze strzechy, podświetlane logo marki i wygodne leżaki przeniosły uczestników wprost do tropikalnej scenerii, gdzie królowały orzeźwiające koktajle na bazie Planteray Rum.

To był świetny początek całej trasy i jesteśmy pewni, że kolejne przystanki dostarczą równie niezapomnianych wrażeń!`,
        footerNote: `Planujesz strefę barową dla swojej marki na festiwalu lub evencie? Skontaktuj się z Art Bar Solutions – zaprojektujemy i wyprodukujemy przestrzeń dopasowaną do Twojej marki i charakteru wydarzenia →`,
      },
      {
        id: 'spirit-of-tribe',
        num: '10',
        date: '18.07.2025',
        fullDate: '18.07.2025 · Polska',
        title: 'Spirit of the tribe w klubie Kaskada w Warszawie',
        excerpt: 'Muzyka elektroniczna, etniczne inspiracje i scenografia, która przenosi w inny wymiar. 18 lipca 2025 roku wspólnie z Barką Kaskada zrealizowaliśmy kolejną odsłonę cyklu imprez tematycznych Art Bar Solutions. Tym razem nadwiślańska przestrzeń zamieniła się w świat inspirowany plemiennymi rytuałami, żywiołem natury i festiwalową energią.',
        s1: 'Muzyka elektroniczna, etniczne inspiracje i scenografia, która przenosi w inny wymiar. 18 lipca 2025 roku wspólnie z Barką Kaskada zrealizowaliśmy kolejną odsłonę cyklu imprez tematycznych Art Bar Solutions. Tym razem nadwiślańska przestrzeń zamieniła się w świat inspirowany plemiennymi rytuałami, żywiołem natury i festiwalową energią.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7038.webp',
        images: [
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7038.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7126.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7902.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A8083.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A8809.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9156.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9327.webp",
          "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9700.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `Tworzymy scenariusz wydarzenia, projektujemy scenografię, przygotowujemy dekoracje i oprawę świetlną oraz koordynujemy produkcję, dbając o spójność wszystkich elementów.`,
        bullets: [],
        effect: `Spirit of the Tribe połączyło etniczne dekoracje, atmosferę ognia i autorską oprawę wizualną z elektronicznymi brzmieniami na dwóch scenach. Na Scenie szamańskiej wystąpili <strong>RAIDHO</strong>, <strong>LIVVY</strong>, <strong>BlueKey</strong> i <strong>Deaf Can Dance</strong>, a scena melodic należała do <strong>Johna Waitera</strong>, <strong>Gigi</strong>, <strong>Afterossi</strong> i <strong>Mazi</strong>. Każda z nich oferowała inną muzyczną podróż, a wspólnym mianownikiem była energia, która łączy ludzi i wciąga w rytm wydarzenia.

Spirit of the Tribe to kolejny przykład naszego podejścia do produkcji eventów – nie tworzymy jedynie imprez, lecz kompletne światy, w których muzyka, przestrzeń i scenografia opowiadają jedną historię.`,
        footerNote: `Art Bar Solutions łączy kreatywną koncepcję z kompleksową produkcją, tworząc przestrzenie i wydarzenia, które przyciągają uwagę. Skontaktuj się z nami i stwórzmy razem coś wyjątkowego→`,
      },
      {
        id: 'planteray',
        num: '09',
        date: '15.07.2025',
        fullDate: '15.07.2025 · Polska',
        title: 'Produkcja strefy Planteray',
        excerpt: 'Dla United Beverages i marki Planteray Rum zaprojektowaliśmy i wykonaliśmy strefę barową w klimacie karaibskiego baru. Powstała przestrzeń, która od pierwszego spojrzenia przenosi gości w tropiki.',
        s1: 'Dla United Beverages i marki Planteray Rum zaprojektowaliśmy i wykonaliśmy strefę barową w klimacie karaibskiego baru. Powstała przestrzeń, która od pierwszego spojrzenia przenosi gości w tropiki.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/planteray/planteray-1.webp',
        images: [
          "assets/images/aktualnosci/planteray/planteray-1.webp",
          "assets/images/aktualnosci/planteray/planteray-2.webp",
          "assets/images/aktualnosci/planteray/planteray-3.webp",
          "assets/images/aktualnosci/planteray/planteray-4.webp",
          "assets/images/aktualnosci/planteray/planteray-5.webp"
        ],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Konstrukcja i design</strong>

Fundamentem instalacji była modułowa konstrukcja <strong>MDS BAR</strong>. Na niej zbudowaliśmy nadbudówkę z frontem, a całość uzupełniliśmy naturalnymi materiałami: bambusową zabudową i dachem ze strzechy. To one nadały przestrzeni autentyczny, tropikalny charakter.`,
        bullets: [],
        effect: `### <strong>Mocny akcent wizualny</strong>

Sercem baru stało się ogromne logo <strong>Planteray Rum</strong>, wyfrezowane w drewnie. Prześwietliliśmy je od środka światłem LED, a litery zamocowaliśmy na transparentnej plexi, dzięki czemu wokół nich powstaje świetlista poświata. Po zmroku znak marki jest doskonale widoczny, przyciąga wzrok gości i buduje niepowtarzalny klimat.

### <strong>Karaibska atmosfera</strong>

Ta realizacja pokazuje, jak modułowa konstrukcja, naturalne materiały i kreatywne detale tworzą strefę, która nie tylko świetnie działa, ale przede wszystkim opowiada historię marki i oddaje klimat jej miejsca pochodzenia.`,
        footerNote: `Chcesz, by Twoja marka miała własny bar z charakterem? Skontaktuj się z nami →`,
      },
      {
        id: 'live-nation',
        num: '08',
        date: '12.07.2025',
        fullDate: '12.07.2025 · Polska',
        title: 'Live Nation na Stadionie Narodowym w Warszawie',
        excerpt: '12 lipca 2025 roku odpowiadaliśmy za obsługę strefy barowej VIP podczas koncertu organizowanego przez agencję Live Nation na PGE Narodowym w Warszawie. Realizacja obejmowała bieżącą obsługę baru oraz zapewnienie sprawnej organizacji serwisu w przestrzeni przeznaczonej dla gości VIP.',
        s1: '12 lipca 2025 roku odpowiadaliśmy za obsługę strefy barowej VIP podczas koncertu organizowanego przez agencję Live Nation na PGE Narodowym w Warszawie. Realizacja obejmowała bieżącą obsługę baru oraz zapewnienie sprawnej organizacji serwisu w przestrzeni przeznaczonej dla gości VIP.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/live-nation/live-nation-IMG20250717212559.webp',
        images: ["assets/images/aktualnosci/live-nation/live-nation-IMG20250717212559.webp", "assets/images/aktualnosci/live-nation/live-nation-IMG20251020173413.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `W <strong>Art Bar Solutions</strong> zapewniamy obsługę barową podczas koncertów, festiwali i wydarzeń specjalnych. Wspieramy organizatorów w realizacji stref barowych, dostosowując zakres obsługi do formatu wydarzenia, specyfiki przestrzeni i potrzeb uczestników.`,
        bullets: [],
        effect: `Strefy VIP są ważną częścią wydarzeń koncertowych, łącząc komfort gości z wysokim standardem obsługi. Podczas realizacji na <strong>PGE Narodowym</strong> kluczowe znaczenie miała sprawna organizacja pracy zespołu, płynna koordynacja serwisu i efektywne funkcjonowanie baru, dopasowane do dynamiki koncertu i natężenia ruchu gości. Dzięki temu uczestnicy mogli skupić się na muzycznych emocjach, korzystając z komfortowej przestrzeni VIP.`,
        footerNote: `Szukasz partnera do obsługi strefy barowej podczas koncertu lub eventu? Skontaktuj się z Art Bar Solutions i porozmawiajmy o potrzebach Twojej realizacji →`,
      },
      {
        id: 'jungle',
        num: '06',
        date: '18.06.2025',
        fullDate: '18.06.2025 · Polska',
        title: 'Welcome to the jungle w klubie Kaskada w Warszawie',
        excerpt: 'Po tropikalnym otwarciu cyklu Art Bar Solutions nad Wisłę wkracza dzika dżungla! Welcome to the Jungle impreza, która odbyła się 18 czerwca 2025 roku, to kolejna odsłona imprez tematycznych realizowanych wspólnie z Barką Kaskada. Tym razem industrialną i nadwiślańską przestrzeń wypełniły tropikalna scenografia, bujna zieleń, motywy safari i świetlne akcenty, które przeniosły uczestników w sam środek egzotycznej przygody.',
        s1: 'Po tropikalnym otwarciu cyklu Art Bar Solutions nad Wisłę wkracza dzika dżungla! Welcome to the Jungle impreza, która odbyła się 18 czerwca 2025 roku, to kolejna odsłona imprez tematycznych realizowanych wspólnie z Barką Kaskada. Tym razem industrialną i nadwiślańską przestrzeń wypełniły tropikalna scenografia, bujna zieleń, motywy safari i świetlne akcenty, które przeniosły uczestników w sam środek egzotycznej przygody.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/jungle/jungle-525213039_24773908858883430_3113468267632495437_n.webp',
        images: ["assets/images/aktualnosci/jungle/jungle-525213039_24773908858883430_3113468267632495437_n.webp", "assets/images/aktualnosci/jungle/jungle-525356319_24773954338878882_6665937040343293896_n.webp", "assets/images/aktualnosci/jungle/jungle-525566707_24773960738878242_5539207150023711635_n.webp", "assets/images/aktualnosci/jungle/jungle-525708708_24773913912216258_7839237749100248436_n.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Za koncepcję kreatywną i kompleksową organizację wydarzenia odpowiada nasz team. Projektujemy scenografię, tworzymy dekoracje i instalacje oraz koordynujemy produkcję, dbając o to, by każda edycja cyklu miała własny charakter.`,
        bullets: [],
        effect: `Dwie sceny, różne muzyczne klimaty i autorska oprawa wizualna stworzyły spójną atmosferę wydarzenia. Na górnej scenie, w rytmach groove, wystąpili: <strong>Shinethrough</strong>, <strong>Kaj Garage</strong>, <strong>Francesca</strong> i <strong>Saint Peter</strong>. Dolna scena od północy należała do brzmień house i tech house, za które odpowiadali <strong>Mi_os</strong>, <strong>SkullFellaz</strong>, <strong>Coccolino</strong> i <strong>Zuzka</strong>.

Welcome to the Jungle to kolejny przykład tego, jak łączymy muzykę, design i produkcję eventową, tworząc tematyczne imprezy, które zmieniają dobrze znaną przestrzeń w zupełnie nowy świat.`,
        footerNote: `Art Bar Solutions tworzy wydarzenia i strefy. Skontaktuj się z nami i porozmawiajmy o Twoim projekcie →`,
      },
      {
        id: 'silesia-beats',
        num: '07',
        date: '19-21.06.2025',
        fullDate: '19-21.06.2025 · Polska',
        title: 'ING Silesia Beats 2025: kompleksowa obsługa stref barowych',
        excerpt: 'Od 19 do 21 czerwca 2025 roku Park Śląski w Chorzowie należał do fanów muzyki elektronicznej. Na ING Silesia Beats wystąpili m.in. Hardwell, Lost Frequencies i Sean Paul, a festiwal odwiedziło w sumie ponad 36 tysięcy osób.',
        s1: 'Od 19 do 21 czerwca 2025 roku Park Śląski w Chorzowie należał do fanów muzyki elektronicznej. Na ING Silesia Beats wystąpili m.in. Hardwell, Lost Frequencies i Sean Paul, a festiwal odwiedziło w sumie ponad 36 tysięcy osób.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/silesia-beats/silesia-beats-2025-1.webp',
        images: ["assets/images/aktualnosci/silesia-beats/silesia-beats-2025-1.webp", "assets/images/aktualnosci/silesia-beats/silesia-beats-2025-2.webp", "assets/images/aktualnosci/silesia-beats/silesia-beats-2025-3.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `### <strong>Duży festiwal, duże wyzwanie</strong>

Trzydniowa impreza na świeżym powietrzu, kilkadziesiąt tysięcy uczestników i szczyty ruchu pod scenami: to scenariusz, w którym bar musi działać jak dobrze nastrojony mechanizm. Zadbaliśmy o każdy jego element, od konstrukcji po ostatni kostkę lodu.`,
        bulletsTitle: 'Co dostarczyliśmy',
        bulletsSubtitle: null,
        bullets: ["<strong>Bary w identyfikacji ING Silesia Beats</strong>", "<strong>System sprzedaży i rozliczeń</strong>", "<strong>Obsługę barową</strong>", "<strong>Logistykę i magazyn</strong>", "<strong>Lód i zatowarowanie</strong>", "<strong>Dostawy i stany magazynowe</strong>"],
        effectTitle: 'Efekt',
        effect: `Przez trzy dni bary stały się jednym z głównych punktów festiwalowej mapy: miejscem spotkań, odpoczynku od tańca i szybkiego uzupełnienia sił. Zagwarantowaliśmy sprawną obsługę bez kolejek, budując pozytywne doświadczenia uczestników.

### <strong>Jeden partner, cały bar</strong>

Infrastruktura, technologia, ludzie, lód i logistyka od jednego wykonawcy. Tak wygląda kompleksowa produkcja stref barowych w praktyce.`,
        footerNote: `Organizujesz festiwal lub duży event? Porozmawiajmy o Twoim barze →`,
      },
      {
        id: 'bary-mds',
        num: '05',
        date: '10.06.2025',
        fullDate: '10.06.2025 · Polska',
        title: 'Produkcja mobilnych barów MDS',
        excerpt: 'Stworzyliśmy MDS (Modular Design System) – własną infrastrukturę barową, którą projektujemy, produkujemy i obsługujemy w 100% samodzielnie. Od pierwszego szkicu w warsztacie po finalny montaż na evencie, odpowiadamy za każdy etap realizacji.',
        s1: 'Stworzyliśmy MDS (Modular Design System) – własną infrastrukturę barową, którą projektujemy, produkujemy i obsługujemy w 100% samodzielnie. Od pierwszego szkicu w warsztacie po finalny montaż na evencie, odpowiadamy za każdy etap realizacji.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/bary-mds/bary-mds-Nano_Banana_2.1_00072.webp',
        images: ["assets/images/aktualnosci/bary-mds/bary-mds-Nano_Banana_2.1_00072.webp", "assets/images/aktualnosci/bary-mds/bary-mds-Nano_Banana_2.1_00073.webp"],
        hasMaterials: true,
        videoUrl: 'assets/images/aktualnosci/bary-mds/bary-mds-video.mp4',
        videoAspect: 16 / 9,
        videoPoster: 'assets/images/aktualnosci/bary-mds/bary-mds-video-poster.webp',
        videoFullWidth: true,
        intro: `System opiera się na uniwersalnych modułach łączonych w dowolne układy. Ta sama konstrukcja doskonale sprawdza się zarówno na kameralnych bankietach, jak i masowych festiwalach dla tysięcy gości, zapewniając powtarzalną jakość, stabilność i pełną swobodę aranżacji.`,
        bulletsTitle: null,
        bulletsSubtitle: 'Co zyskujesz jako organizator?',
        bullets: ["<strong>Elastyczność</strong>: Bar o dowolnej długości i kształcie,</br>precyzyjnie dopasowany do przestrzeni i skali wydarzenia.", "<strong>Szybkość:</strong> Zoptymalizowana logistyka oraz błyskawiczny montaż i demontaż,</br>oszczędzające czas podczas prób i produkcji.", "<strong>Personalizacja:</strong> Spójny, nowoczesny wygląd z opcją łatwego brandingu</br>pod identyfikację wizualną marki lub motyw przewodni eventu.", "<strong>Funkcjonalność:</strong> W pełni wyposażone stanowiska ze zintegrowanym oświetleniem LED RGB, profesjonalnymi speedrackami i kompletną instalacją elektryczną.", "<strong>Jeden partner:</strong> Projekt, konstrukcja, technika i obsługa barmańska</br>spoczywają w jednych rękach."],
        effect: `<strong>MDS</strong> to fundament naszej oferty i dowód na to, jak w praktyce rozumiemy całościową realizację stref barowych.`,
        footerNote: `Planujesz festiwal, event lub bankiet? Zaprojektujmy Twój bar →`,
      },
      {
        id: 'przyjazn',
        num: '04',
        date: '01.06.2025',
        fullDate: '01.06.2025 · Polska',
        title: 'Projekt i realizacja bramy wejściowej w klubie Przyjaźń',
        excerpt: 'Dla lokalu Przyjaźń zaprojektowaliśmy i wykonaliśmy scenograficzną bramę wejściową. To pierwszy element, który widzą goście, więc od progu buduje charakter całego miejsca.',
        s1: 'Dla lokalu Przyjaźń zaprojektowaliśmy i wykonaliśmy scenograficzną bramę wejściową. To pierwszy element, który widzą goście, więc od progu buduje charakter całego miejsca.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/przyjazn/przyjazn-1.webp',
        images: ["assets/images/aktualnosci/przyjazn/przyjazn-1.webp", "assets/images/aktualnosci/przyjazn/przyjazn-2.webp", "assets/images/aktualnosci/przyjazn/przyjazn-3.webp", "assets/images/aktualnosci/przyjazn/przyjazn-4.webp", "assets/images/aktualnosci/przyjazn/przyjazn-5.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Brama ma formę wysokiego łuku o geometrycznej, ludowej w duchu ornamentyce. Ażurowe filary pokrywa gęsty wzór z trójkątów i linii, a nad nimi rozchodzi się promienisty, zębaty wieniec jak aureola słońca. Centralnym punktem jest logo: pomarańczowe słońce ze spiralą i napis <strong>„PRZYJAŹŃ</strong>” w ciepłym, retro kroju liter.`,
        bulletsTitle: 'Co zrobiliśmy?',
        bulletsSubtitle: null,
        bullets: ["projekt graficzny<br>i&nbsp;konstrukcyjny bramy", "wykonanie ażurowych elementów<br>wyciętych laserowo", "wykonanie podświetlanego logo<br>i&nbsp;szyldu z&nbsp;nazwą lokalu", "oświetlenie bramy", "transport, montaż i&nbsp;wkomponowanie bramy<br>w&nbsp;istniejące wejście i&nbsp;zieleń"],
        effectTitle: 'Efekt',
        effect: `Ciepła, rozpoznawalna brama, w której kolor słońca kontrastuje z szarością okolicznej architektury. Zaprasza do środka, zapowiada klimat lokalu i działa jak znak firmowy, który goście chętnie fotografują.

<strong>Art Bar Solutions</strong> projektuje i wykonuje scenografię dla lokali i wydarzeń, od bram wejściowych i dekoracji po całe strefy eventowe.`,
        footerNote: `Potrzebujesz konceptu lub scenografii dla swojego lokalu? Skontaktuj się z nami →`,
      },
      {
        id: 'riverlights',
        num: '03',
        date: '24.05.2025',
        fullDate: '24.05.2025 · Polska',
        title: 'Riverlights 2025. Oświetlenie parady statków na Wiśle',
        excerpt: 'W Warszawie 24 maja odbyła się jedna z najbardziej widowiskowych imprez wodnych: Riverlights, parada rozświetlonych łodzi, w której muzyka, światło i woda tworzą nocne widowisko. Wydarzenie od 2020 roku organizuje Fundacja Do Dzieła!, przy wsparciu miasta Warszawa i Dzielnicy Wisła. Art Bar Solutions odpowiadał za oświetlenie jednostek pływających i występy taneczne performance.',
        s1: 'W Warszawie 24 maja odbyła się jedna z najbardziej widowiskowych imprez wodnych: Riverlights, parada rozświetlonych łodzi, w której muzyka, światło i woda tworzą nocne widowisko. Wydarzenie od 2020 roku organizuje Fundacja Do Dzieła!, przy wsparciu miasta Warszawa i Dzielnicy Wisła. Art Bar Solutions odpowiadał za oświetlenie jednostek pływających i występy taneczne performance.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/riverlights/riverlights-496769482_680660558157247_8894439264282079227_n.webp',
        images: ["assets/images/aktualnosci/riverlights/riverlights-496769482_680660558157247_8894439264282079227_n.webp", "assets/images/aktualnosci/riverlights/riverlights-499803643_689521353937834_979966908159767657_n.webp", "assets/images/aktualnosci/riverlights/riverlights-500179978_693806093509360_5156418878319912761_n.webp", "assets/images/aktualnosci/riverlights/riverlights-500232268_693385763551393_4051380601989981536_n.webp", "assets/images/aktualnosci/riverlights/riverlights-500392545_693385796884723_3908969088866288602_n.webp", "assets/images/aktualnosci/riverlights/riverlights-710755834_992571253632841_6923766683771610933_n.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Po zachodzie słońca Wisła zamieniła się w scenę. Statki ozdobione światłem płynęły z <strong>Dworca Wodnego WWA</strong> w stronę Cypla Czerniakowskiego, a z bulwarów, mostów i plaż oglądały je tysiące widzów.`,
        bulletsTitle: 'Nasza rola',
        bulletsSubtitle: null,
        bullets: ["projekt oświetlenia<br>22 jednostek,", "dekoracje świetlne", "występy taneczne - performance", "montaż i&nbsp;obsługa techniczna<br>podczas parady."],
        effectTitle: 'Efekt',
        effect: `Światło, które podkreśla sylwetki statków i odbijając się w powierzchni wody, zbudowało atmosferę i klimat parady od pierwszej do ostatniej łodzi.

<strong>Art Bar Solutions</strong> tworzy unikalne koncepty eventowe: od stref barowych, przez scenografię, po oświetlenie dużych wydarzeń plenerowych.`,
        footerNote: `Planujesz wydarzenie, które ma robić wrażenie po zmroku? Skontaktuj się z nami →`,
      },
      {
        id: 'flamingo-party',
        num: '02',
        date: '23.05.2025',
        fullDate: '23.05.2025 · Polska',
        title: 'Flamingo Party w klubie Kaskada w Warszawie',
        excerpt: 'Letnie noce nad Wisłą zyskują nowy wymiar. Wspólnie z Barką Kaskada rozpoczęliśmy cykl imprez tematycznych Art Bar Solutions, w których muzyka, scenografia, światło i działania artystyczne tworzą spójną, dopracowaną oprawę wydarzenia.',
        s1: 'Letnie noce nad Wisłą zyskują nowy wymiar. Wspólnie z Barką Kaskada rozpoczęliśmy cykl imprez tematycznych Art Bar Solutions, w których muzyka, scenografia, światło i działania artystyczne tworzą spójną, dopracowaną oprawę wydarzenia.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/flamingo-party/flamingo-party-515278312_24568059902801661_2577079048995295614_n (1).webp',
        images: ["assets/images/aktualnosci/flamingo-party/flamingo-party-515278312_24568059902801661_2577079048995295614_n (1).webp", "assets/images/aktualnosci/flamingo-party/flamingo-party-515681618_24568059849468333_4792959048973108754_n.webp", "assets/images/aktualnosci/flamingo-party/flamingo-party-515711795_24568059779468340_1561083272275841699_n.webp", "assets/images/aktualnosci/flamingo-party/flamingo-party-515921715_24568059852801666_6829113257485881721_n.webp", "assets/images/aktualnosci/flamingo-party/flamingo-party-516415748_24568059602801691_2099291939786563619_n.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: `Autorska scenografia, świetlne instalacje i tropikalne akcenty zamieniły przestrzeń barki w wyjątkowy, letni świat.`,
        bullets: [],
        effect: `Pierwsza odsłona to <strong>23 maja Flamingo Party</strong> – tropikalny klimat, neonowe kolory, flamingi i energia inspirowana Miami Vice. Dwie sceny wypełniła muzyka house, tech house, melodic i progressive. Na scenie house / tech house zagrali <strong>BlueKey</strong>, <strong>Weikum</strong>, <strong>Meskalino</strong> i <strong>Krizzy</strong>, a za brzmienia melodic / progressive odpowiadali <strong>Pacio Melodija</strong>, <strong>Florian Bernz</strong>, <strong>Sincz i Mazi</strong>.

<strong>Flamingo Party</strong> otworzyło cykl, w którym każda kolejna edycja to nowy motyw, nowa scenografia i kolejna odsłona letniego życia nad Wisłą.`,
        footerNote: `Planujesz wydarzenie, które ma wyróżniać się nie tylko programem, ale też wyjątkową oprawą? Porozmawiajmy o Twoim pomyśle i stwórzmy coś razem →`,
      },
      {
        id: 'mlynowa',
        num: '01',
        date: '04.2025',
        fullDate: '04.2025 · Polska',
        title: 'Młynowa projekt lokalu sezonowego w Białymstoku',
        excerpt: 'Zespół Art Bar Solutions zakończył kompleksowe odświeżenie artystyczne przestrzeni Młynowej w Białymstoku. Naszym zadaniem było nadanie miejscu nowej energii, charakteru i spójnej tożsamości wizualnej, która podkreśla atmosferę lokalu i staje się wyjątkowym tłem dla gości.',
        s1: 'Zespół Art Bar Solutions zakończył kompleksowe odświeżenie artystyczne przestrzeni Młynowej w Białymstoku. Naszym zadaniem było nadanie miejscu nowej energii, charakteru i spójnej tożsamości wizualnej, która podkreśla atmosferę lokalu i staje się wyjątkowym tłem dla gości.',
        s2: null,
        coverImg: 'assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184559.webp',
        images: ["assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184559.webp", "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184726.webp", "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250520211049.webp", "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250520212835.webp"],
        hasMaterials: true,
        videoUrl: null,
        intro: ``,
        bulletsTitle: 'Co zrobiliśmy?',
        bulletsSubtitle: 'Przeprowadziliśmy pełną metamorfozę dekoracyjno-scenograficzną:',
        bullets: ["nowa kolorystyka<br>i&nbsp;aranżacja kontenerów,", "brama wejściowa<br>z&nbsp;dużym neonem „<strong>Młynowa</strong>”,", "nowe elementy dekoracyjne,<br>w&nbsp;tym ręcznie wykonane akcenty artystyczne,", "zielone kompozycje i&nbsp;detale,<br>które dodają przestrzeni świeżości,", "dopracowane oświetlenie,<br>które po&nbsp;zmroku buduje niepowtarzalny klimat."],
        effectTitle: 'Efekt',
        effect: `Nowoczesna, dopracowana i instagramowa przestrzeń, która od pierwszego kroku przez bramę buduje klimat miejsca. Działa jak naturalna scenografia dla wieczorów, wydarzeń i weekendowych imprez.

<strong>Art Bar Solutions</strong> specjalizuje się w tworzeniu unikalnych przestrzeni eventowych i barowych, zarówno w nowych projektach, jak i przy kreatywnym odświeżaniu istniejących lokali.`,
        footerNote: `Planujesz odświeżenie swojego lokalu lub nowy projekt? Skontaktuj się z nami →`,
      }
    ];

    let currentModalNewsItem = artbarNewsDatabase[0]; // Domyślnie najświeższy wpis: Targi Event Expo Poland
    let newsOpener;
    let currentModalPhotoIndex = 0; // Aktualny indeks zdjęcia wybranego w modalu

    // ══════════════════════════════════════════════
    // INTERAKTYWNA KARUZELA REALIZACJI (ARTBAR LUXURY CAROUSEL)
    // ══════════════════════════════════════════════
    let newsCarouselIndex = 0;

    function getCarouselVisibleCount() {
      // 1 kafelek na telefonach (< 768px), 2 kafelki na tabletach (768px - 1023px), 3 kafelki na Desktopie (>= 1024px)
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    }

    function getMaxCarouselIndex() {
      const visible = getCarouselVisibleCount();
      return Math.max(0, artbarNewsDatabase.length - visible);
    }

    // Zmienne obsługi przeciągania myszką
    let carouselHasDragged = false;
    let isCarouselDragging = false;
    let carouselDragStartX = 0;
    let carouselDragDiffX = 0;
    let carouselStartOffset = 0;

    function renderNewsCarousel() {
      const track = document.getElementById('news-carousel-track');
      if (!track) return;
      track.innerHTML = '';

      artbarNewsDatabase.forEach((item, idx) => {
        const slide = document.createElement('article');
        slide.className = 'news-carousel-slide flex-shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc((100%-48px)/3)] obsidian-card rounded-xl overflow-hidden border border-[#FACB7D]/25 bg-[#0a0a0a] flex flex-col justify-between hover:border-[#FACB7D] transition-colors duration-300 group cursor-pointer';
        slide.setAttribute('data-news-id', item.id);
        slide.setAttribute('data-news-idx', String(idx));
        
        // Kliknięcie w kafelek otwiera modal (jeśli nie był to gest przeciągania myszką)
        slide.addEventListener('click', (e) => {
          if (carouselHasDragged) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          newsOpener = slide.querySelector('button');
          openNewsModalById(item.id, 0);
        });

        slide.innerHTML = `
          <div>
            <!-- Okładka z powiększoną czytelną datą -->
            <div class="relative w-full h-56 sm:h-60 overflow-hidden bg-[#070707]">
              ${(item.hasMaterials && item.coverImg) ? `
                <img src="${item.coverImg}" alt="" loading="lazy" decoding="async" class="w-full h-full object-cover" style="object-position: ${getImageObjectPosition(item.coverImg)};">
                <div class="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-black/40 pointer-events-none"></div>
              ` : `
                <div class="w-full h-full flex flex-col items-center justify-center bg-[#070707] border-b border-white/5 relative overflow-hidden group-hover:bg-[#0c0c0c] transition-colors select-none">
                  <div class="w-12 h-12 rounded-full bg-white/[0.03] border border-[#FACB7D]/25 flex items-center justify-center text-[#FACB7D]/60 mb-2.5 shadow-[0_0_15px_rgba(250,203,125,0.08)]">
                    <svg class="w-5 h-5 opacity-70 text-[#FACB7D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  </div>
                  <span class="text-xs uppercase tracking-[0.22em] font-semibold text-[#FACB7D]/80 font-mono">Brak zdjęcia</span>
                </div>
              `}
              <div class="absolute top-3.5 left-3.5 flex items-center gap-2 pointer-events-none z-10">
                <span class="px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-[#FACB7D]/60 text-[#FACB7D] text-xs font-mono font-bold tracking-wider uppercase">${item.date}</span>
              </div>
            </div>

            <!-- Treść kafelka: powiększony tytuł i czytelniejszy opis -->
            <div class="p-6 pb-2">
              <h3 id="news-heading-${item.id}" class="font-serif-luxury text-xl font-bold text-white group-hover:text-[#FACB7D] transition-colors leading-snug mb-3">
                ${item.title}
              </h3>
              <div class="text-xs text-[#f5efe6]/80 leading-relaxed font-light space-y-1.5">
                <p class="text-white/90 leading-snug font-light">${(item.s1 || item.excerpt || '').replace(/<\/?(strong|b)\b[^>]*>/gi, '')}</p>
                ${item.s2 ? `<p class="text-[#f5efe6]/65 leading-snug font-light">${item.s2.replace(/<\/?(strong|b)\b[^>]*>/gi, '')}</p>` : ''}
              </div>
            </div>
          </div>

          <!-- Złoty link tekstowy w prawym dolnym rogu (Zobacz pełen opis) -->
          <div class="px-6 pb-6 pt-3 flex justify-end">
            <button type="button" aria-haspopup="dialog" aria-describedby="news-heading-${item.id}" class="inline-flex items-center gap-1.5 text-sm font-serif-luxury font-semibold text-[#FACB7D] group-hover:text-white transition-colors tracking-wide min-h-8">
              <span>Zobacz pełen opis</span>
              <svg class="w-3.5 h-3.5 transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
          </div>
        `;
        track.appendChild(slide);
      });

      updateNewsCarouselPosition();
      syncNewsColumnsHeight();
    }

    function updateNewsCarouselPosition() {
      const track = document.getElementById('news-carousel-track');
      const counter = document.getElementById('news-carousel-counter');
      const progress = document.getElementById('news-carousel-progress');
      if (!track) return;

      const visible = getCarouselVisibleCount();
      const maxIdx = getMaxCarouselIndex();
      newsCarouselIndex = Math.max(0, Math.min(newsCarouselIndex, maxIdx));
      track.querySelectorAll('.news-carousel-slide').forEach((slide, index) => {
        const inView = index >= newsCarouselIndex && index < newsCarouselIndex + visible;
        slide.setAttribute('aria-hidden', String(!inView));
        slide.querySelector('button').tabIndex = inView ? 0 : -1;
      });

      const firstSlide = track.querySelector('.news-carousel-slide');
      if (firstSlide) {
        const slideWidth = firstSlide.offsetWidth;
        const gap = 24; // gap-6
        const offset = newsCarouselIndex * (slideWidth + gap);
        track.style.transform = `translateX(-${offset}px)`;
      }

      if (counter) {
        const start = newsCarouselIndex + 1;
        const end = Math.min(newsCarouselIndex + visible, artbarNewsDatabase.length);
        counter.textContent = `${start}${visible > 1 ? ' - ' + end : ''} / ${artbarNewsDatabase.length}`;
      }

      if (progress) {
        const pct = ((newsCarouselIndex + visible) / artbarNewsDatabase.length) * 100;
        progress.style.width = `${Math.min(100, Math.max(6, pct))}%`;
      }
    }

    function navNewsCarousel(direction) {
      const maxIdx = getMaxCarouselIndex();
      newsCarouselIndex += direction;
      if (newsCarouselIndex > maxIdx) {
        newsCarouselIndex = 0;
      } else if (newsCarouselIndex < 0) {
        newsCarouselIndex = maxIdx;
      }
      updateNewsCarouselPosition();
    }

    function slideNewsCarouselToItem(newsId) {
      const idx = artbarNewsDatabase.findIndex(n => n.id === newsId);
      if (idx !== -1) {
        newsCarouselIndex = Math.min(idx, getMaxCarouselIndex());
        updateNewsCarouselPosition();
      }
    }

    // Obsługa strzałek karuzeli (zarówno górne przyciski jak i na krawędziach kafelka)
    const cPrevBtn = document.getElementById('news-carousel-prev');
    const cNextBtn = document.getElementById('news-carousel-next');
    if (cPrevBtn) cPrevBtn?.addEventListener('click', () => navNewsCarousel(-1));
    if (cNextBtn) cNextBtn?.addEventListener('click', () => navNewsCarousel(1));

    const vPrevBtn = document.getElementById('news-viewport-prev');
    const vNextBtn = document.getElementById('news-viewport-next');
    if (vPrevBtn) {
      vPrevBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navNewsCarousel(-1);
      });
    }
    if (vNextBtn) {
      vNextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navNewsCarousel(1);
      });
    }

    // Obsługa przeciągania myszką oraz płynnego dotyku (Swipe / Touch Drag)
    const cViewport = document.getElementById('news-carousel-viewport');
    const cTrack = document.getElementById('news-carousel-track');
    let isHorizontalGesture = null;

    function getCarouselCurrentOffset() {
      const firstSlide = cTrack ? cTrack.querySelector('.news-carousel-slide') : null;
      if (!firstSlide) return 0;
      const slideWidth = firstSlide.offsetWidth;
      const gap = 24;
      return newsCarouselIndex * (slideWidth + gap);
    }

    if (cViewport && cTrack) {
      cViewport.style.cursor = 'grab';

      // 1. MOUSE DRAG (Przeciąganie myszką na komputerze)
      cViewport?.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (e.target.closest('#news-viewport-prev') || e.target.closest('#news-viewport-next')) return;
        
        isCarouselDragging = true;
        carouselHasDragged = false;
        carouselDragDiffX = 0;
        carouselDragStartX = e.clientX;
        carouselStartOffset = getCarouselCurrentOffset();
        cTrack.style.transition = 'none';
        cViewport.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isCarouselDragging) return;
        carouselDragDiffX = e.clientX - carouselDragStartX;
        if (Math.abs(carouselDragDiffX) > 6) {
          carouselHasDragged = true;
        }
        const currentOffset = carouselStartOffset - carouselDragDiffX;
        cTrack.style.transform = `translateX(-${currentOffset}px)`;
      });

      window.addEventListener('mouseup', () => {
        if (!isCarouselDragging) return;
        isCarouselDragging = false;
        cViewport.style.cursor = 'grab';
        cTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';

        if (carouselHasDragged && Math.abs(carouselDragDiffX) > 40) {
          if (carouselDragDiffX > 0) {
            navNewsCarousel(-1);
          } else {
            navNewsCarousel(1);
          }
        } else {
          updateNewsCarouselPosition();
        }

        setTimeout(() => {
          carouselHasDragged = false;
        }, 100);
      });

      // 2. TOUCH DRAG (TELEFONY I TABLETY: Płynne śledzenie palca i bezpieczny swipe)
      cViewport?.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        if (e.target.closest('#news-viewport-prev') || e.target.closest('#news-viewport-next')) return;

        isCarouselDragging = true;
        carouselHasDragged = false;
        isHorizontalGesture = null;
        carouselDragDiffX = 0;
        carouselDragStartX = e.touches[0].clientX;
        carouselDragStartY = e.touches[0].clientY;
        carouselStartOffset = getCarouselCurrentOffset();
      }, { passive: true });

      cViewport?.addEventListener('touchmove', (e) => {
        if (!isCarouselDragging || e.touches.length !== 1) return;

        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const diffX = currentX - carouselDragStartX;
        const diffY = currentY - carouselDragStartY;

        // Rozpoznanie intencji: swipe poziomy kafelka vs pionowy scroll strony
        if (isHorizontalGesture === null) {
          if (Math.abs(diffX) > 7 || Math.abs(diffY) > 7) {
            isHorizontalGesture = Math.abs(diffX) > Math.abs(diffY);
          }
        }

        if (isHorizontalGesture) {
          // Swipe poziomy: przesuwamy kafelek na żywo i blokujemy pionowy bounce
          if (e.cancelable) e.preventDefault();
          carouselHasDragged = true;
          carouselDragDiffX = diffX;
          cTrack.style.transition = 'none';
          const currentOffset = carouselStartOffset - carouselDragDiffX;
          cTrack.style.transform = `translateX(-${currentOffset}px)`;
        }
      }, { passive: false });

      cViewport?.addEventListener('touchend', () => {
        if (!isCarouselDragging) return;
        isCarouselDragging = false;
        cTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';

        if (isHorizontalGesture && carouselHasDragged && Math.abs(carouselDragDiffX) > 40) {
          if (carouselDragDiffX > 0) {
            navNewsCarousel(-1);
          } else {
            navNewsCarousel(1);
          }
        } else {
          updateNewsCarouselPosition();
        }

        setTimeout(() => {
          carouselHasDragged = false;
          isHorizontalGesture = null;
        }, 120);
      });

      cViewport?.addEventListener('touchcancel', () => {
        isCarouselDragging = false;
        cTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        updateNewsCarouselPosition();
        setTimeout(() => {
          carouselHasDragged = false;
          isHorizontalGesture = null;
        }, 120);
      });
    }

    window.addEventListener('resize', () => {
      updateNewsCarouselPosition();
      syncNewsColumnsHeight();
    });

    // ══════════════════════════════════════════════
    // PRZESTRZENNA NAWIGACJA 3D W OKNIE MODALA
    // ══════════════════════════════════════════════
    function navigateNewsModal(direction) {
      if (!currentModalNewsItem) return;
      const currentIdx = artbarNewsDatabase.findIndex(n => n.id === currentModalNewsItem.id);
      if (currentIdx === -1) return;

      const total = artbarNewsDatabase.length;
      const nextIdx = (currentIdx + direction + total) % total;
      const nextItem = artbarNewsDatabase[nextIdx];

      if (currentModalNewsItem && currentModalNewsItem.id === 'bary-mds') {
        import('../3d/mds-bar-viewer.js?v=nozoom').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=clean2').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});
      }

      

      const card = document.getElementById('news-modal-card');
      if (card) {
        card.style.opacity = '0.35';
        card.style.transform = `scale(0.97) translateX(${direction * -20}px)`;
        setTimeout(() => {
          openNewsModalById(nextItem.id, 0);
          card.style.opacity = '1';
          card.style.transform = 'scale(1) translateX(0)';
          card.scrollTop = 0;
        }, 150);
      } else {
        openNewsModalById(nextItem.id, 0);
      }
    }

    function updateModalAdjacentPeeks(currentIdx) {
      if (typeof currentIdx !== 'number' || currentIdx < 0) return;
      const total = artbarNewsDatabase.length;
      const prevIdx = (currentIdx - 1 + total) % total;
      const nextIdx = (currentIdx + 1) % total;

      const prevItem = artbarNewsDatabase[prevIdx];
      const nextItem = artbarNewsDatabase[nextIdx];

      // Lewy podgląd 3D
      const pImg = document.getElementById('news-modal-peek-prev-img');
      const pDate = document.getElementById('news-modal-peek-prev-date');
      const pTitle = document.getElementById('news-modal-peek-prev-title');
      if (pImg) {
        if (prevItem.hasMaterials && prevItem.coverImg) {
          pImg.style.display = '';
          pImg.src = prevItem.coverImg;
          pImg.style.objectPosition = getImageObjectPosition(prevItem.coverImg);
        } else {
          pImg.style.display = 'none';
        }
      }
      if (pDate) pDate.textContent = prevItem.date;
      if (pTitle) pTitle.textContent = prevItem.title;

      // Prawy podgląd 3D
      const nImg = document.getElementById('news-modal-peek-next-img');
      const nDate = document.getElementById('news-modal-peek-next-date');
      const nTitle = document.getElementById('news-modal-peek-next-title');
      if (nImg) {
        if (nextItem.hasMaterials && nextItem.coverImg) {
          nImg.style.display = '';
          nImg.src = nextItem.coverImg;
          nImg.style.objectPosition = getImageObjectPosition(nextItem.coverImg);
        } else {
          nImg.style.display = 'none';
        }
      }
      if (nDate) nDate.textContent = nextItem.date;
      if (nTitle) nTitle.textContent = nextItem.title;
    }

    // Generowanie siatki kafelków (Historia wpisów w formie eleganckiego gridu z miniaturami i datami)
    function renderNewsButtonsList() {
      const historyCounter = document.getElementById('news-history-counter');
      if (historyCounter) {
        historyCounter.textContent = `${artbarNewsDatabase.length} wydarzeń`;
      }
      const listEl = document.getElementById('news-buttons-list');
      if (!listEl) return;
      listEl.innerHTML = '';

      artbarNewsDatabase.forEach((item, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.setAttribute('aria-haspopup', 'dialog');
        card.className = 'w-full text-left p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-[#FACB7D]/10 hover:border-[#FACB7D]/50 transition-all duration-200 group flex items-center gap-3 cursor-pointer select-none';

        card.innerHTML = `
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-white/10 group-hover:border-[#FACB7D]/50 shrink-0 bg-black/60 relative flex items-center justify-center">
            ${(item.hasMaterials && item.coverImg) ? `
              <img src="${item.coverImg}" alt="" loading="lazy" decoding="async" class="w-full h-full object-cover" style="object-position: ${getImageObjectPosition(item.coverImg)};">
            ` : `
              <div class="w-full h-full flex flex-col items-center justify-center bg-[#070707] text-center p-0.5">
                <span class="text-[8px] font-mono uppercase tracking-wider font-semibold text-[#FACB7D]/70 leading-tight">Brak<br>zdjęcia</span>
              </div>
            `}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-[10px] font-mono font-bold text-[#FACB7D] uppercase tracking-wider mb-0.5 truncate">
              ${item.date}
            </div>
            <div class="text-xs font-normal text-white/95 group-hover:text-[#FACB7D] transition-colors line-clamp-2 leading-snug" style="font-family: 'Montserrat', sans-serif;">
              ${item.title}
            </div>
          </div>
        `;

        card?.addEventListener('click', () => {
          newsOpener = card;
          slideNewsCarouselToItem(item.id);
          openNewsModalById(item.id, 0);
        });

        listEl.appendChild(card);
      });
    }

    function syncNewsColumnsHeight() {
      // W układzie pełnej szerokości grid posiada stałą, zoptymalizowaną wysokość (max-h-[300px]) ze scrollowaniem
    }

    // Dynamiczna podmiana Ramki 2 po kliknięciu wpisu z listy
        

    // Otwieranie pełnego modala z treścią i galerią
        // Gdy strona jest otwarta z dysku (file://), YouTube odrzuca osadzanie (błąd 153) - pokazujemy miniaturę z linkiem do YouTube
        function artbarYtId(src) {
      const m = String(src || '').match(/embed\/([a-zA-Z0-9_-]{11})/);
      return m ? m[1] : null;
    }
        function artbarYtFallbackHtml(src) {
      const id = artbarYtId(src);
      if (!id) return '';
      return '<a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener" style="position:absolute;inset:0;display:block;background:#000 url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg) center/cover no-repeat;">' +
        '<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:68px;height:48px;border-radius:12px;background:rgba(0,0,0,.78);border:1px solid #FACB7D;display:flex;align-items:center;justify-content:center;"><span style="border-style:solid;border-width:10px 0 10px 18px;border-color:transparent transparent transparent #FACB7D;margin-left:4px;"></span></span></a>';
    }
        function getYouTubeEmbedUrl(url) {
      if (!url) return null;
      if (url.includes('/embed/')) {
        return url;
      }
      const match = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([a-zA-Z0-9_-]{11})/);
      if (match) {
        return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;
      }
      return url;
    }

        // Słownik orientacji zdjęć (pion / poziom)
    const artbarImageOrientations = {"assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-01.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-02.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-sopot/xii-festiwal-whisky-sopot-03.webp": false, "assets/images/aktualnosci/strefa-planteray-na-festiwalu/strefa-planteray-na-festiwalu-Kopia_IMG_20261029_150821.webp": true, "assets/images/aktualnosci/koncert-zabson-hollywood-smile/koncert-zabson-hollywood-smile-ZABSON_GOING_1000x1000_TOUR.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A0894_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A0931_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A0938_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A0998_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1038_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1282_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1351_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1381_web.webp": true, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1385_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1454_web.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-na-279A1542_web.webp": false, "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184559.webp": false, "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250417184726.webp": true, "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250520211049.webp": false, "assets/images/aktualnosci/mlynowa/mlynowa-Kopia IMG20250520212835.webp": false, "assets/images/aktualnosci/flamingo-party/flamingo-party-515278312_24568059902801661_2577079048995295614_n (1).webp": false, "assets/images/aktualnosci/flamingo-party/flamingo-party-515681618_24568059849468333_4792959048973108754_n.webp": true, "assets/images/aktualnosci/flamingo-party/flamingo-party-515711795_24568059779468340_1561083272275841699_n.webp": true, "assets/images/aktualnosci/flamingo-party/flamingo-party-515921715_24568059852801666_6829113257485881721_n.webp": true, "assets/images/aktualnosci/flamingo-party/flamingo-party-516415748_24568059602801691_2099291939786563619_n.webp": true, "assets/images/aktualnosci/riverlights/riverlights-496769482_680660558157247_8894439264282079227_n.webp": false, "assets/images/aktualnosci/riverlights/riverlights-499803643_689521353937834_979966908159767657_n.webp": true, "assets/images/aktualnosci/riverlights/riverlights-500179978_693806093509360_5156418878319912761_n.webp": false, "assets/images/aktualnosci/riverlights/riverlights-500232268_693385763551393_4051380601989981536_n.webp": false, "assets/images/aktualnosci/riverlights/riverlights-500392545_693385796884723_3908969088866288602_n.webp": false, "assets/images/aktualnosci/riverlights/riverlights-710755834_992571253632841_6923766683771610933_n.webp": true, "assets/images/aktualnosci/przyjazn/przyjazn-1.webp": true, "assets/images/aktualnosci/przyjazn/przyjazn-2.webp": true, "assets/images/aktualnosci/przyjazn/przyjazn-3.webp": false, "assets/images/aktualnosci/przyjazn/przyjazn-4.webp": false, "assets/images/aktualnosci/przyjazn/przyjazn-5.webp": true, "assets/images/2024.12.31-Art-Bar-26-768x512.webp": false, "assets/images/2024.12.31-Art-Bar-73-2.webp": false, "assets/images/gallery/2024.12.31-Art-Bar-108-2.webp": false, "assets/images/aktualnosci/jungle/jungle-525213039_24773908858883430_3113468267632495437_n.webp": false, "assets/images/aktualnosci/jungle/jungle-525356319_24773954338878882_6665937040343293896_n.webp": false, "assets/images/aktualnosci/jungle/jungle-525566707_24773960738878242_5539207150023711635_n.webp": true, "assets/images/aktualnosci/jungle/jungle-525708708_24773913912216258_7839237749100248436_n.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-IMG20250618214634.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-IMG20250618214734.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-IMG20250618222003.webp": false, "assets/images/aktualnosci/live-nation/live-nation-IMG20250717212559.webp": false, "assets/images/aktualnosci/live-nation/live-nation-IMG20251020173413.webp": false, "assets/images/aktualnosci/planteray/planteray-IMG-20250724-WA0003.webp": false, "assets/images/aktualnosci/planteray/planteray-IMG20250724101719.webp": false, "assets/images/aktualnosci/planteray/planteray-IMG20250729131812.webp": true, "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-IMG20250731175416.webp": false, "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Messenger_creation_FF3F5F84-68AA-43D7-9E30-38A743556145.webp": false, "assets/images/aktualnosci/better-bar-show-w/better-bar-show-w-IMG20250804202938 (1).webp": false, "assets/images/aktualnosci/better-bar-show-w/better-bar-show-w-IMG20250804203015 (1).webp": false, "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250815200440.webp": false, "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250815201330.webp": true, "assets/images/aktualnosci/neptun-calling-w-klubie/neptun-calling-w-klubie-IMG20250816003357.webp": true, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG-20250825-WA0017.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250820182912.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20250821155647.webp": false, "assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-IMG_0145.webp": false, "assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-Kopia IMG_0154.webp": false, "assets/images/aktualnosci/strefa-barowa-mocti/strefa-barowa-mocti-Kopia MOCTI_PREV_LUDZIE_3.webp": false, "assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-IMG-20251120-WA0000.webp": true, "assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-IMG-20251120-WA0004.webp": true, "assets/images/aktualnosci/30-lecie-impel-zig/30-lecie-impel-zig-Kopia IMG-20251120-WA0002.webp": true, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-589739223_829103300046156_738340979324061415_n.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-589752194_829103290046157_1348093356004804902_n.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-591408729_829103306712822_2508272238526593308_n.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia Photo_3040.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia Photo_3106.webp": false, "assets/images/aktualnosci/koncert-coma-vip-na/koncert-coma-vip-na-IMG20251207163347.webp": true, "assets/images/aktualnosci/koncert-coma-vip-na/koncert-coma-vip-na-IMG20251207163519.webp": true, "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0802.webp": false, "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0805.webp": false, "assets/images/aktualnosci/ark-the-blaze-w/ark-the-blaze-w-IMG_0811.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9202-2.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9255-2.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9380.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9422.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9532.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9627.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-3S8A9753.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/impreza-sylwestrowa-festivaland-w-IMG_8793.webp": true, "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-3S8A0108.webp": false, "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-3S8A0127.webp": false, "assets/images/aktualnosci/udzial-w-targach-fbe/udzial-w-targach-fbe-3S8A0644.webp": false, "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213205038.webp": false, "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213205200.webp": false, "assets/images/aktualnosci/ark-korolova-w-hali/ark-korolova-w-hali-IMG20260213214233.webp": false, "assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228105405.webp": false, "assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228105415.webp": false, "assets/images/aktualnosci/sikelia-di-terrazzino-w/sikelia-di-terrazzino-w-IMG20260228121314.webp": false, "assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0213.webp": false, "assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0240.webp": false, "assets/images/aktualnosci/circoloco-warsaw-w-muzeum/circoloco-warsaw-w-muzeum-0A1A0427.webp": false, "assets/images/aktualnosci/strefa-barowa-dla-firmy/strefa-barowa-dla-firmy-IMG20260523193344.webp": false, "assets/images/aktualnosci/strefa-barowa-dla-firmy/strefa-barowa-dla-firmy-IMG20260523204219.webp": false, "assets/images/aktualnosci/rooftop-be-about/rooftop-be-about-IMG20260618133058.webp": false, "assets/images/aktualnosci/rooftop-be-about/rooftop-be-about-IMG20260618172838.webp": false, "assets/images/aktualnosci/rooftop-be-about/rooftop-be-about-IMG20260618224022.webp": false, "assets/images/aktualnosci/barber-night-s6-w/barber-night-s6-w-Messenger_creation_CAC977C0-651F-44E1-8431-824B16646A1A.webp": false, "assets/images/aktualnosci/before-festival-w-siedlcach/before-festival-w-siedlcach-20260619_160745.webp": false, "assets/images/aktualnosci/before-festival-w-siedlcach/before-festival-w-siedlcach-20260619_160802.webp": false, "assets/images/aktualnosci/sikelia-di-tarrazzino-w/sikelia-di-tarrazzino-w-IMG-20260621-WA0005.webp": true, "assets/images/aktualnosci/zakup-namiotow-i-szkolenie/zakup-namiotow-i-szkolenie-IMG20260727140534.webp": false, "assets/images/aktualnosci/zakup-namiotow-i-szkolenie/zakup-namiotow-i-szkolenie-IMG20260727143134.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-20260730_120318.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-20260730_171804.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20260819174035.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20260819174742.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG20260820213841.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG_20260826_023021_862.webp": false, "assets/images/aktualnosci/festiwal-wisloujscie-w-gdansku/festiwal-wisloujscie-w-gdansku-IMG_20260826_023021_944.webp": false, "assets/images/aktualnosci/event-w-stylu-boho/event-w-stylu-boho-IMG20260904185350.webp": false, "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-829738134_29214744774799794_1353027114779338448_n.webp": false, "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-829968750_29214744761466462_744772577248014698_n.webp": false, "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-831240202_29214744764799795_5896056766345836499_n.webp": false, "assets/images/aktualnosci/targi-event-expo-poland/targi-event-expo-poland-831327300_29214744768133128_6996826654849923360_n.webp": false, "assets/images/aktualnosci/planteray/planteray-1.webp": false, "assets/images/aktualnosci/planteray/planteray-2.webp": false, "assets/images/aktualnosci/planteray/planteray-3.webp": false, "assets/images/aktualnosci/planteray/planteray-4.webp": false, "assets/images/aktualnosci/planteray/planteray-5.webp": false, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7038.webp": true, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7126.webp": true, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A7902.webp": true, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A8083.webp": true, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A8809.webp": false, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9156.webp": false, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9327.webp": false, "assets/images/aktualnosci/spirit-of-tribe/spirit-of-tribe-Kopia_B79A9700.webp": false, "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731143759.webp": true, "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731172705.webp": true, "assets/images/aktualnosci/strefa-barowa-planteray-na/strefa-barowa-planteray-na-Kopia_IMG20250731172914.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia_Photo_3040.webp": false, "assets/images/aktualnosci/secretos-daniela-majewskiego-w/secretos-daniela-majewskiego-w-Kopia_Photo_3106.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_084240.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_093742.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_214514.webp": false, "assets/images/aktualnosci/rap-poludnie-w-bielsko/rap-poludnie-w-bielsko-Kopia_20260730_214908.webp": false, "assets/images/aktualnosci/bary-mds/bary-mds-Nano_Banana_2.1_00072.webp": false, "assets/images/aktualnosci/bary-mds/bary-mds-Nano_Banana_2.1_00073.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-2025-1.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-2025-2.webp": false, "assets/images/aktualnosci/silesia-beats/silesia-beats-2025-3.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-1.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-2.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-3.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-4.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-5.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-6.webp": true, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-7.webp": false, "assets/images/aktualnosci/impreza-sylwestrowa-festivaland-w/festivaland-2025-8.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-1.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-2.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-3.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-4.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-5.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-6.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-7.webp": true, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-8.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-9.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-10.webp": false, "assets/images/aktualnosci/xii-festiwal-whisky-na/xii-festiwal-whisky-2026-11.webp": false, "assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-1.webp": false, "assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-2.webp": false, "assets/images/aktualnosci/strefa-planteray-na-festiwalu/planteray-festiwal-whisky-2025-3.webp": true};

    function isImagePortrait(url) {
      if (!url) return false;
      if (typeof artbarImageOrientations[url] === 'boolean') {
        return artbarImageOrientations[url];
      }
      return false;
    }

    const _nmAspectCache = {};
    let nmGalleryItems = [];
    let nmOpenToken = 0;

    // Rzeczywiste proporcje zdjęcia (uwzględnia orientację EXIF, bo mierzymy w przeglądarce)
    function getImageAspect(url) {
      if (_nmAspectCache[url]) return Promise.resolve(_nmAspectCache[url]);
      return new Promise(resolve => {
        const im = new Image();
        im.onload = () => {
          const a = (im.naturalWidth && im.naturalHeight) ? im.naturalWidth / im.naturalHeight : 1.5;
          _nmAspectCache[url] = a;
          resolve(a);
        };
        im.onerror = () => resolve(1.5);
        im.src = url;
      });
    }

    // Rzeczywiste proporcje wideo (obsługa wideo pionowych 9:16 oraz poziomych 16:9)
    const _nmVideoAspectCache = {};
    function getVideoAspect(url, isYt, definedAspect) {
      if (typeof definedAspect === 'number' && definedAspect > 0) {
        return Promise.resolve(definedAspect);
      }
      if (!url) return Promise.resolve(16 / 9);
      if (isYt) return Promise.resolve(16 / 9);
      if (_nmVideoAspectCache[url]) return Promise.resolve(_nmVideoAspectCache[url]);
      return new Promise(resolve => {
        const v = document.createElement('video');
        v.preload = 'metadata';
        let done = false;
        const finish = (asp) => {
          if (done) return;
          done = true;
          _nmVideoAspectCache[url] = asp;
          resolve(asp);
        };
        const timer = setTimeout(() => {
          finish(url.includes('rooftop') || url.includes('barber') || url.includes('sikelia') || url.includes('namiot') || url.includes('boho') ? (608 / 1080) : (16 / 9));
        }, 500);
        v.onloadedmetadata = () => {
          clearTimeout(timer);
          if (v.videoWidth && v.videoHeight) {
            finish(v.videoWidth / v.videoHeight);
          } else {
            finish(608 / 1080);
          }
        };
        v.onerror = () => {
          clearTimeout(timer);
          finish(608 / 1080);
        };
        v.src = url;
      });
    }

    // Układ galerii: rzędy o równej wysokości, każde zdjęcie w swoich proporcjach, bez nakładania i bez przycinania
    function layoutNewsGallery() {
      const box = document.getElementById('news-modal-gallery');
      if (!box || !nmGalleryItems.length) return;
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) box.style.height = Math.round(window.innerHeight * 0.7) + 'px';
      else box.style.height = '';
      const W = box.clientWidth;
      const H = box.clientHeight;
      if (!W || !H) return;
      const g = 12;
      const items = nmGalleryItems;
      const total = items.reduce((s, it) => s + it.aspect, 0);

      let best = null;
      if (currentModalNewsItem && currentModalNewsItem.videoFullWidth && items.some(it => it.type === 'video')) {
        const vidItem = items.find(it => it.type === 'video');
        const imgItems = items.filter(it => it.type !== 'video');
        const rows = [];
        if (vidItem) rows.push([vidItem]);
        if (imgItems.length) rows.push(imgItems);

        const rowInfo = rows.map(r => {
          const sumA = r.reduce((s, it) => s + it.aspect, 0);
          return { items: r, sumA, h: (W - g * (r.length - 1)) / sumA };
        });
        const sumH = rowInfo.reduce((s, r) => s + r.h, 0);
        const avail = H - g * (rows.length - 1);
        const f = Math.min(1, avail / sumH);
        const area = rowInfo.reduce((s, r) => s + (r.h * f) * (r.h * f) * r.sumA, 0);
        best = { rowInfo, f, area };
      } else {
        for (let k = 1; k <= Math.min(items.length, 4); k++) {
          const target = total / k;
          const rows = [];
          let cur = [], curSum = 0;
          items.forEach(it => {
            if (cur.length && rows.length < k - 1 && (curSum + it.aspect - target) > (target - curSum)) {
              rows.push(cur); cur = []; curSum = 0;
            }
            cur.push(it); curSum += it.aspect;
          });
          if (cur.length) rows.push(cur);

          const rowInfo = rows.map(r => {
            const sumA = r.reduce((s, it) => s + it.aspect, 0);
            return { items: r, sumA, h: (W - g * (r.length - 1)) / sumA };
          });
          const sumH = rowInfo.reduce((s, r) => s + r.h, 0);
          const avail = H - g * (rows.length - 1);
          const f = Math.min(1, avail / sumH);
          const area = rowInfo.reduce((s, r) => s + (r.h * f) * (r.h * f) * r.sumA, 0);
          if (!best || area > best.area) best = { rowInfo, f, area };
        }
      }

      const inner = document.createElement('div');
      inner.className = 'absolute inset-0 flex flex-col justify-center items-center';
      inner.style.gap = g + 'px';
      best.rowInfo.forEach(r => {
        const row = document.createElement('div');
        row.className = 'flex justify-center';
        row.style.gap = g + 'px';
        const h = Math.floor(r.h * best.f);
        r.items.forEach(it => {
          const cell = document.createElement('div');
          cell.className = 'relative rounded-xl overflow-hidden border border-[#FACB7D]/35 shadow-xl bg-black/50 shrink-0';
          cell.style.width = Math.floor(h * it.aspect) + 'px';
          cell.style.height = h + 'px';
          if (it.type === 'video') {
            if (it.isYt) {
              cell.innerHTML = (location.protocol === 'file:' ? '<div id="news-modal-video-iframe" class="w-full h-full" style="position:relative;">' + artbarYtFallbackHtml(it.src) + '</div>' : '<iframe id="news-modal-video-iframe" class="w-full h-full" src="' + it.src + '" title="Wideo realizacji" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>') +
                '<button type="button" class="nlb-video-expand-btn absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/85 hover:bg-[#FACB7D] text-[#FACB7D] hover:text-black border border-[#FACB7D]/60 hover:border-[#FACB7D] text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-95" title="Pełny podgląd wideo">' +
                  '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>' +
                  '<span>Pełny ekran</span>' +
                '</button>';
            } else {
              cell.innerHTML = '<div class="relative w-full h-full bg-black flex items-center justify-center group/vid">' +
                '<video id="news-modal-video-player" class="w-full h-full object-cover bg-black rounded-xl" controls controlsList="nofullscreen nodownload noremoteplayback" disablePictureInPicture playsinline preload="metadata" poster="' + (it.poster || '') + '">' +
                  '<source src="' + it.src + '" type="video/mp4">' +
                  'Twoja przeglądarka nie obsługuje odtwarzania wideo.' +
                '</video>' +
                '<div class="absolute top-2.5 left-2.5 z-10 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-[#FACB7D]/60 text-[#FACB7D] text-[10px] font-mono font-bold uppercase tracking-wider shadow-lg">' +
                  '<span class="w-1.5 h-1.5 rounded-full bg-[#FACB7D] animate-pulse"></span>' +
                  '<span>Wideo</span>' +
                '</div>' +
                '<button type="button" class="nlb-video-expand-btn absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/85 hover:bg-[#FACB7D] text-[#FACB7D] hover:text-black border border-[#FACB7D]/60 hover:border-[#FACB7D] text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-95" title="Pełny podgląd wideo">' +
                  '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>' +
                  '<span>Pełny ekran</span>' +
                '</button>' +
              '</div>';
            }
            const expBtn = cell.querySelector('.nlb-video-expand-btn');
            if (expBtn) {
              expBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openNewsLightboxCurrent(it.galleryIdx);
              });
            }
            const localVid = cell.querySelector('#news-modal-video-player');
            if (localVid) {
              localVid.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                openNewsLightboxCurrent(it.galleryIdx);
              });
            }
          } else {
            cell.classList.add('group', 'cursor-zoom-in');
            cell.innerHTML = '<img src="' + it.url + '" alt="" class="w-full h-full object-cover">' +
              '<div class="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">' +
              '<span class="px-2 py-0.5 rounded-md bg-black/85 border border-[#FACB7D]/70 text-[#FACB7D] text-[10px] font-mono font-bold tracking-wider uppercase">Powiększ</span></div>';
            cell.addEventListener('click', () => openNewsLightboxCurrent(it.galleryIdx));
          }
          row.appendChild(cell);
        });
        inner.appendChild(row);
      });
      box.innerHTML = '';
      box.appendChild(inner);
    }

    // Ujednolicona wielkość czcionki oraz stabilna, pełnoekranowa struktura kolumn we wszystkich kartach
    function fitNewsText() {
      const col = document.getElementById('news-modal-textcol');
      const inner = document.getElementById('news-modal-textinner');
      const body = document.getElementById('news-modal-body');
      const gallery = document.getElementById('news-modal-gallery');
      if (!col || !inner) return;

      const isDesktop = window.innerWidth >= 1024;
      // Stała, ujednolicona wielkość czcionki we wszystkich kartach wydarzeń
      inner.style.fontSize = isDesktop ? '15.5px' : '15px';

      const hasGallery = gallery && !gallery.classList.contains('hidden');
      if (body) {
        if (!isDesktop) {
          body.style.gridTemplateColumns = '';
        } else if (currentModalNewsItem && currentModalNewsItem.id === 'bary-mds') {
          body.style.gridTemplateColumns = 'minmax(0, 1.15fr) minmax(0, 1fr)';
        } else if (hasGallery) {
          body.style.gridTemplateColumns = 'minmax(0, 5fr) minmax(0, 6fr)';
        } else {
          body.style.gridTemplateColumns = 'minmax(0, 1fr)';
        }
      }
    }

    function refreshNewsModalLayout() {
      const backdrop = document.getElementById('news-modal-backdrop');
      if (!backdrop || backdrop.classList.contains('hidden')) return;
      fitNewsText();
      layoutNewsGallery();
    }
    window.addEventListener('resize', refreshNewsModalLayout);

    function openNewsModalById(newsId, selectedImgIndex = 0) {
      const item = artbarNewsDatabase.find(n => n.id === newsId);
      if (!item) return;
      currentModalNewsItem = item;
      currentModalPhotoIndex = 0;
      const token = ++nmOpenToken;

      const backdrop = document.getElementById('news-modal-backdrop');
      const bgImg = document.getElementById('news-modal-bg-img');
      const editionEl = document.getElementById('news-modal-edition-badge');
      const counterEl = document.getElementById('news-modal-counter');
      const catEl = document.getElementById('news-modal-category');
      const titleEl = document.getElementById('news-modal-title');
      const leadEl = document.getElementById('news-modal-lead');
      const contentEl = document.getElementById('news-modal-content');
      const galleryEl = document.getElementById('news-modal-gallery');
      const bodyEl = document.getElementById('news-modal-body');
      const mainEl = document.getElementById('news-modal-card');
      if (!backdrop) return;

      // Zatrzymaj poprzednio odtwarzane wideo/iframe przed wczytaniem nowej tresci
      const prevVideo = document.getElementById('news-modal-video-player');
      if (prevVideo) {
        try { prevVideo.pause(); prevVideo.removeAttribute('src'); prevVideo.load(); } catch(e) {}
      }
      const prevIframe = document.getElementById('news-modal-video-iframe');
      if (prevIframe) {
        try { prevIframe.src = ''; } catch(e) {}
      }

      if (mainEl) mainEl.scrollTop = 0;
      const textColEl = document.getElementById('news-modal-textcol');
      if (textColEl) textColEl.scrollTop = 0;
      if (bgImg) {
        if (item.hasMaterials && item.coverImg) {
          bgImg.style.display = '';
          bgImg.src = item.coverImg;
          bgImg.style.objectPosition = getImageObjectPosition(item.coverImg);
        } else {
          bgImg.src = '';
          bgImg.style.display = 'none';
        }
      }
      const cardBgImg = document.getElementById('news-modal-card-bg-img');
      if (cardBgImg) {
        if (item.hasMaterials && item.coverImg) {
          cardBgImg.style.display = '';
          cardBgImg.src = item.coverImg;
          cardBgImg.style.objectPosition = getImageObjectPosition(item.coverImg);
        } else {
          cardBgImg.src = '';
          cardBgImg.style.display = 'none';
        }
      }
      if (editionEl) editionEl.textContent = item.date;
      if (catEl) catEl.textContent = item.category || '';
      if (titleEl) titleEl.textContent = item.title;
      if (counterEl) {
        const curIdx = artbarNewsDatabase.findIndex(n => n.id === item.id);
        counterEl.textContent = `${String(curIdx + 1).padStart(2, '0')} / ${String(artbarNewsDatabase.length).padStart(2, '0')}`;
      }

      // Lead + treść (bez powtarzania leadu w pierwszym akapicie)
      const leadText = item.s1 ? (item.s1 + (item.s2 ? ' ' + item.s2 : '')) : (item.excerpt || '');
      if (leadEl) leadEl.innerHTML = leadText;

      const norm = s => s.replace(/\s+/g, ' ').trim();
      const paragraphs = (item.intro || '').split(/\n\s*\n/).filter(p => p.trim()).map(norm);
      const canon = s => s.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
      if (paragraphs.length) {
        const nlead = norm(leadText);
        const cl = canon(leadText);
        while (paragraphs.length) {
          const p0 = paragraphs[0];
          const cp0 = canon(p0);
          if (nlead.includes(p0) || (cl && cp0 && cl.includes(cp0))) {
            paragraphs.shift();
          } else if (p0.startsWith(nlead)) {
            const rest = p0.slice(nlead.length).trim();
            if (rest) { paragraphs[0] = rest; break; }
            else { paragraphs.shift(); break; }
          } else { break; }
        }
      }
      const hasBullets = !!(item.bullets && item.bullets.length);
      const parasHtml = paragraphs.map((p, pIdx) => {
        if (p.startsWith('### ') || p.startsWith('## ') || p.startsWith('# ')) {
          const cleanHeading = p.replace(/^#{1,3}\s+/, '');
          const mt = pIdx === 0 ? '0.2em' : '1.5em';
          return `
            <div class="news-modal-subheading flex items-center gap-2.5" style="margin-top:${mt};margin-bottom:0.8em;">
              <span class="font-bold text-white uppercase tracking-wider text-[1.02em] leading-snug" style="font-family: 'Montserrat', sans-serif;">${cleanHeading}</span>
              <div class="h-px flex-1 bg-gradient-to-r from-[#FACB7D]/35 via-[#FACB7D]/15 to-transparent"></div>
            </div>`;
        }
        const isLastPara = pIdx === paragraphs.length - 1;
        const mb = (isLastPara && hasBullets) ? '1.5em' : '1.18em';
        return `<p class="text-[#f5efe6]/90 leading-[1.68] tracking-normal" style="margin-bottom:${mb};">${p}</p>`;
      }).join('');

      let bulletsHtml = '';
      if (hasBullets) {
        let titleText = item.bulletsTitle ? item.bulletsTitle.trim() : '';
        let subtitleText = item.bulletsSubtitle ? item.bulletsSubtitle.trim() : '';

        // Fallback / legacy support if subtitle was embedded in bulletsTitle:
        if (!subtitleText && titleText) {
          if (titleText.includes('</br>') || titleText.includes('<br>')) {
            const parts = titleText.split(/<\/?br\s*\/?>/i);
            titleText = parts[0].trim();
            subtitleText = parts.slice(1).join(' ').trim();
          } else if (titleText.includes('\n')) {
            const parts = titleText.split('\n');
            titleText = parts[0].trim();
            subtitleText = parts.slice(1).join(' ').trim();
          } else if (/^Zakres prac:\s*(.+)$/i.test(titleText)) {
            const m = titleText.match(/^Zakres prac:\s*(.+)$/i);
            titleText = 'Zakres prac';
            subtitleText = m[1].trim();
          }
        }

        // Clean trailing colon from bold title
        if (titleText && titleText.endsWith(':')) {
          titleText = titleText.slice(0, -1).trim();
        }

        if (!titleText && !subtitleText) {
          titleText = 'Zakres realizacji';
        }

        let bulletsHeaderHtml = '';
        if (titleText && subtitleText) {
          bulletsHeaderHtml = `
            <div style="margin-bottom: 1.3em;">
              <span class="font-bold text-white uppercase tracking-[0.14em] text-[0.96em] sm:text-[1.06em] leading-snug block" style="font-family: 'Montserrat', sans-serif;">${titleText}</span>
              <div class="h-px w-full max-w-lg bg-gradient-to-r from-[#FACB7D]/50 via-[#FACB7D]/20 to-transparent mt-2 mb-2.5"></div>
              <p class="text-[#f5efe6]/85 font-light sm:font-normal text-[0.90em] sm:text-[0.96em] leading-relaxed normal-case" style="font-family: 'Montserrat', sans-serif;">${subtitleText}</p>
            </div>`;
        } else if (titleText) {
          bulletsHeaderHtml = `
            <div style="margin-bottom: 1.3em;">
              <span class="font-bold text-white uppercase tracking-[0.14em] text-[0.96em] sm:text-[1.06em] leading-snug block" style="font-family: 'Montserrat', sans-serif;">${titleText}</span>
              <div class="h-px w-full max-w-lg bg-gradient-to-r from-[#FACB7D]/50 via-[#FACB7D]/20 to-transparent mt-2.5"></div>
            </div>`;
        } else if (subtitleText) {
          bulletsHeaderHtml = `
            <div style="margin-bottom: 1.3em;">
              <p class="text-[#f5efe6]/85 font-light sm:font-normal text-[0.90em] sm:text-[0.96em] leading-relaxed normal-case mb-2.5" style="font-family: 'Montserrat', sans-serif;">${subtitleText}</p>
              <div class="h-px w-full max-w-lg bg-gradient-to-r from-[#FACB7D]/50 via-[#FACB7D]/20 to-transparent"></div>
            </div>`;
        }

        const isShortBullets = item.bullets.every(b => b.length < 55);

        const bulletsItemsHtml = item.bullets.map((b) => {
          let cleanB = b.trim().replace(/[,;]\s*$/, '');
          cleanB = cleanB.replace(/\((https?:\/\/[^\s)]+)\)/g, (m, url) => {
            return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[#FACB7D] underline decoration-[#FACB7D]/50 hover:decoration-[#FACB7D] hover:text-white transition-colors ml-1.5 font-semibold text-[0.88em]"><span>odwiedź stronę</span><svg class="w-3 h-3 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg></a>`;
          });

          let title = '';
          let desc = '';

          if (cleanB.includes(':') && !cleanB.startsWith('http')) {
            const colonIdx = cleanB.indexOf(':');
            title = cleanB.slice(0, colonIdx).trim();
            desc = cleanB.slice(colonIdx + 1).trim();
          } else {
            title = cleanB;
            desc = '';
          }

          let contentInner = '';
          if (desc) {
            contentInner = `
              <div class="font-medium text-white tracking-wide text-[0.90em] sm:text-[0.96em] leading-snug" style="font-family: 'Montserrat', sans-serif;">${title}</div>
              <div class="text-[#f5efe6]/80 font-light text-[0.84em] sm:text-[0.90em] leading-relaxed mt-1" style="font-family: 'Montserrat', sans-serif;">${desc}</div>`;
          } else {
            const capTitle = title.replace(/^([a-ząćęłńóśźż])/i, m => m.toUpperCase());
            contentInner = `<div class="text-[#f5efe6]/90 font-normal tracking-wide text-[0.88em] sm:text-[0.94em] leading-snug" style="font-family: 'Montserrat', sans-serif;">${capTitle}</div>`;
          }

          return `
            <li class="flex items-start gap-3 sm:gap-3.5 text-left">
              <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-[#FACB7D] shrink-0 mt-[5px] inline-block shadow-[0_0_6px_rgba(250,203,125,0.4)]"></span>
              <div class="flex-1 min-w-0">
                ${contentInner}
              </div>
            </li>`;
        }).join('');

        bulletsHtml = `
          <div class="news-modal-plan-section" style="margin: 2.0em 0 2.2em;">
            ${bulletsHeaderHtml}
            <ul class="${isShortBullets ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 sm:gap-y-5' : 'space-y-4 sm:space-y-5'}">
              ${bulletsItemsHtml}
            </ul>
          </div>`;
      }

      let effectHtml = '';
      if (item.effect) {
        const eff = item.effect.split(/\n\s*\n/).filter(p => p.trim()).map(norm);
        effectHtml = `
          <div class="border-t border-[#FACB7D]/25" style="padding-top:1.4em;margin-top:1.4em;">
            ${item.effectTitle ? `
              <div class="news-modal-subheading flex items-center gap-2.5" style="margin-bottom:0.85em;">
                <span class="font-bold text-white uppercase tracking-wider text-[0.98em] leading-snug" style="font-family: 'Montserrat', sans-serif;">${item.effectTitle}</span>
                <div class="h-px flex-1 bg-gradient-to-r from-[#FACB7D]/35 via-[#FACB7D]/15 to-transparent"></div>
              </div>` : ''}
            ${eff.map(p => {
              if (p.startsWith('### ') || p.startsWith('## ') || p.startsWith('# ')) {
                const cleanHeading = p.replace(/^#{1,3}\s+/, '');
                return `
                  <div class="news-modal-subheading flex items-center gap-2.5" style="margin-top:1.2em;margin-bottom:0.7em;">
                    <span class="font-bold text-white uppercase tracking-wider text-[1.02em] leading-snug" style="font-family: 'Montserrat', sans-serif;">${cleanHeading}</span>
                    <div class="h-px flex-1 bg-gradient-to-r from-[#FACB7D]/35 via-[#FACB7D]/15 to-transparent"></div>
                  </div>`;
              }
              return `<p class="text-[#f5efe6]/90 leading-[1.68] tracking-normal" style="margin-bottom:1.15em;">${p}</p>`;
            }).join('')}
          </div>`;
      }
      // Wideo
      const hasVideo = !!item.videoUrl;
      let videoSrc = item.videoUrl;
      let isYt = false;
      if (hasVideo) {
        isYt = item.videoUrl.includes('youtube') || item.videoUrl.includes('youtu.be');
        if (isYt) videoSrc = getYouTubeEmbedUrl(item.videoUrl);
      }

      
            // Wideo: dla bary-mds umieszczane na lewej stronie przed sekcja "Co zyskujesz jako organizator?"
      let mdsVideoHtml = '';
      if (item.id === 'bary-mds' && hasVideo && videoSrc) {
        mdsVideoHtml = `
          <div class="news-modal-video-section" style="margin: 2.2em 0 2.5em;">
            <div class="flex items-center gap-2.5" style="margin-bottom: 1.0em;">
              <span class="font-bold text-white uppercase tracking-[0.18em]" style="font-family: 'Montserrat', sans-serif; font-size:0.88em;">Prezentacja Wideo</span>
              <div class="h-px flex-1 bg-gradient-to-r from-[#FACB7D]/40 via-[#FACB7D]/15 to-transparent"></div>
            </div>
            <div class="relative w-full max-w-[540px] rounded-2xl overflow-hidden border border-[#FACB7D]/35 bg-black/90 shadow-[0_15px_45px_rgba(0,0,0,0.85)] aspect-video group/video">
              <video 
                id="news-modal-video-player" 
                class="w-full h-full object-cover bg-black" 
                controls 
                controlsList="nodownload noremoteplayback" 
                playsinline 
                preload="metadata" 
                poster="${item.videoPoster || ''}"
                src="${videoSrc}"
              >
                <source src="${videoSrc}" type="video/mp4">
                Twoja przegladarka nie obsluguje wideo.
              </video>
              <div class="absolute top-2.5 left-2.5 z-10 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-[#FACB7D]/60 text-[#FACB7D] text-[10px] font-mono font-bold uppercase tracking-wider shadow-lg">
                <span class="w-1.5 h-1.5 rounded-full bg-[#FACB7D] animate-pulse"></span>
                <span>Wideo HD</span>
              </div>
              <button 
                type="button" 
                onclick="toggleNewsVideoFullscreen()" 
                class="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/85 hover:bg-[#FACB7D] text-[#FACB7D] hover:text-black border border-[#FACB7D]/60 hover:border-[#FACB7D] text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-95" 
                title="Pelny podglad wideo na pelnym ekranie"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
                <span>Pelny ekran</span>
              </button>
            </div>
          </div>
        `;
      }

      if (contentEl) {
        if (item.id === 'bary-mds' && mdsVideoHtml) {
          contentEl.innerHTML = parasHtml + mdsVideoHtml + bulletsHtml + effectHtml;
        } else {
          contentEl.innerHTML = parasHtml + bulletsHtml + effectHtml;
        }
      }

      // CTA
      const ctaTitleEl = document.getElementById('news-modal-cta-title');
      const ctaDescEl = document.getElementById('news-modal-cta-desc');
      if (ctaTitleEl && ctaDescEl) {
        if (item.footerNote) {
          const cleanNote = item.footerNote.replace(/\s*→.*$/, '').trim();
          if (cleanNote.includes('?')) {
            const parts = cleanNote.split('?');
            ctaTitleEl.textContent = parts[0].trim() + '?';
            ctaDescEl.textContent = parts.slice(1).join('?').trim() || 'Nasz zespół przygotuje dedykowaną koncepcję artystyczną i strefę barową.';
          } else {
            ctaTitleEl.textContent = cleanNote;
            ctaDescEl.textContent = 'Nasz zespół przygotuje dedykowaną koncepcję artystyczną i kompleksową strefę barową.';
          }
        } else {
          ctaTitleEl.textContent = 'Planujesz festiwal, event lub bankiet?';
          ctaDescEl.textContent = 'Zaprojektujmy Twój bar. Skontaktuj się z nami.';
        }
      }

      // Zdjęcia (+ wideo jako pierwszy element galerii)
      const allImages = (item.hasMaterials && item.images && item.images.length) ? item.images : ((item.hasMaterials && item.coverImg) ? [item.coverImg] : []);

// hasVideo i videoSrc zainicjalizowane powyzej


      const hasRealPhotos = allImages.length > 0;
      const hasGallery = hasRealPhotos || hasVideo;
      if (bodyEl) {
        bodyEl.classList.toggle('lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]', true);
      }
      if (galleryEl) {
        galleryEl.innerHTML = '';
        galleryEl.classList.remove('hidden');
      }
      nmGalleryItems = [];

      const isOpening = backdrop.classList.contains('hidden');
      backdrop.classList.remove('hidden');
      if (isOpening) document.getElementById('news-close-btn').focus({ preventScroll: true });
      document.body.style.overflow = 'hidden';
      fitNewsText();

      if (item.id === 'bary-mds') {
        const textCol = document.getElementById('news-modal-textcol');

        // Ujednolicony JEDEN pasek przewijania dla calego modala (nie dzielimy na dwa osobne paski)
        if (bodyEl) {
          bodyEl.className = 'relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-thin grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-8 lg:gap-14 p-6 sm:p-8 lg:p-12';
        }
        if (textCol) {
          textCol.className = 'min-h-0 pr-0 sm:pr-2 lg:pr-4';
        }
        if (galleryEl) {
          galleryEl.classList.remove('hidden');
          // Prawe skrzydlo: modul 3D Bar & Regal oraz pod nim modul przegladu gotowych ukladow barow 3D
          galleryEl.className = 'relative w-full flex flex-col items-center justify-start';
          galleryEl.style.height = '';
          galleryEl.innerHTML = `
            <div id="mds-3d-mount" class="w-full flex flex-col items-center"></div>
            
            <!-- Sekcja Prezentacji Ukladów Barów 3D pod animacją rozkładania -->
            <div id="mds-presets-section" class="w-full flex flex-col items-center mt-12 pt-8 border-t border-[#FACB7D]/20">
              <div id="mds-presets-3d-mount" class="w-full"></div>
            </div>
          `;

          import('../3d/mds-bar-viewer.js?v=nozoom').then((mod) => {
            if (token !== nmOpenToken) return;
            mod.mountMdsBarViewer(document.getElementById('mds-3d-mount'));
          }).catch(err => {
            console.error('Blad montowania modulu 3D MDS:', err);
          });

          import('../3d/bar-presets-viewer.js?v=clean2').then((mod) => {
            if (token !== nmOpenToken) return;
            mod.mountBarPresetsViewer(document.getElementById('mds-presets-3d-mount'));
          }).catch(err => {
            console.error('Blad montowania modulu presetow 3D:', err);
          });
        }
        requestAnimationFrame(() => { fitNewsText(); });
        return;
      } else {
        // Zniszcz instancje 3D w oknie news jeśli przełączono na inny artykuł
        import('../3d/mds-bar-viewer.js?v=nozoom').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=clean2').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});

        // Reset klas layoutu dla standardowych kart aktualności
        const textCol = document.getElementById('news-modal-textcol');
        if (bodyEl) {
          bodyEl.className = 'relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-rows-[minmax(0,1fr)] gap-6 lg:gap-10 p-5 sm:p-7 lg:p-9';
          bodyEl.scrollTop = 0;
        }
        if (textCol) {
          textCol.className = 'min-h-0 overflow-y-auto scrollbar-thin pr-1 sm:pr-2.5';
          textCol.scrollTop = 0;
        }
        if (galleryEl) {
          galleryEl.className = 'relative min-h-0 min-w-0';
          galleryEl.style.height = '';
        }
      }

      const videoAspectPromise = (hasVideo && videoSrc)
        ? getVideoAspect(videoSrc, isYt, item.videoAspect)
        : Promise.resolve(16 / 9);

      if (!hasRealPhotos && !hasVideo) {
        if (galleryEl) {
          galleryEl.innerHTML = `
            <div class="w-full h-64 sm:h-80 lg:h-full min-h-[300px] rounded-2xl border border-white/10 bg-white/[0.02] flex flex-col items-center justify-center p-8 text-center backdrop-blur-md select-none">
              <div class="w-16 h-16 rounded-full bg-[#FACB7D]/10 border border-[#FACB7D]/30 flex items-center justify-center text-[#FACB7D] mb-4 shadow-[0_0_20px_rgba(250,203,125,0.15)]">
                <svg class="w-8 h-8 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </div>
              <div class="font-serif-luxury font-bold text-[#FACB7D] text-lg uppercase tracking-wider mb-1.5">Brak zdjęcia</div>
              <p class="text-xs text-[#f5efe6]/60 max-w-xs font-light leading-relaxed">Materiały fotograficzne z tego wydarzenia są w trakcie przygotowania.</p>
            </div>
          `;
        }
        requestAnimationFrame(() => { fitNewsText(); });
      } else {
        Promise.all([Promise.all(allImages.map(getImageAspect)), videoAspectPromise]).then(([aspects, vidAspect]) => {
          if (token !== nmOpenToken) return;
          const items = [];
          if (hasVideo && videoSrc) {
            items.push({
              type: 'video',
              isYt,
              src: videoSrc,
              aspect: vidAspect || (item.videoAspect || (isYt ? 16 / 9 : (608 / 1080))),
              poster: item.videoPoster || item.coverImg || ''
            });
          }
          allImages.forEach((url, i) => items.push({ type: 'img', url, idx: i, aspect: aspects[i] }));
          items.forEach((it, gIdx) => { it.galleryIdx = gIdx; });
          nmGalleryItems = items;
          requestAnimationFrame(() => { fitNewsText(); layoutNewsGallery(); });
        });
      }
    }

    // ══════════════════════════════════════════════
    // LOGIKA PEŁNOEKRANOWEGO LIGHTBOXA DLA AKTUALNOŚCI (ZDJĘCIA I WIDEO)
    // ══════════════════════════════════════════════
    let currentLightboxMedia = [];
    let currentLightboxIndex = 0;
    let currentLightboxTitle = '';

    function openNewsLightbox(mediaList, startIndex = 0, title = '') {
      if (!mediaList || mediaList.length === 0) return;
      currentLightboxMedia = mediaList.map(item => {
        if (typeof item === 'string') return { type: 'img', url: item };
        return item;
      });
      currentLightboxIndex = Math.max(0, Math.min(startIndex, currentLightboxMedia.length - 1));
      currentLightboxTitle = title || (currentModalNewsItem ? currentModalNewsItem.title : '');

      const nlb = document.getElementById('news-lightbox');
      if (!nlb) return;

      // Zatrzymaj wideo w tle w modalu aktualności, aby dźwięk się nie nakładał
      const modalPlayer = document.getElementById('news-modal-video-player');
      if (modalPlayer) {
        try { modalPlayer.pause(); } catch(e) {}
      }

      renderNewsLightboxSlide();
      renderNewsLightboxThumbs();

      nlb.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }

    function openNewsLightboxCurrent(index) {
      if (!currentModalNewsItem) return;
      let mediaList = [];
      if (nmGalleryItems && nmGalleryItems.length > 0) {
        mediaList = nmGalleryItems.map(it => {
          if (it.type === 'video') {
            return {
              type: 'video',
              isYt: it.isYt,
              src: it.src,
              poster: it.poster
            };
          } else {
            return {
              type: 'img',
              url: it.url
            };
          }
        });
      } else {
        if (currentModalNewsItem.videoUrl) {
          const isYt = currentModalNewsItem.videoUrl.includes('youtube') || currentModalNewsItem.videoUrl.includes('youtu.be');
          const videoSrc = isYt ? getYouTubeEmbedUrl(currentModalNewsItem.videoUrl) : currentModalNewsItem.videoUrl;
          mediaList.push({
            type: 'video',
            isYt,
            src: videoSrc,
            poster: currentModalNewsItem.videoPoster || currentModalNewsItem.coverImg || ''
          });
        }
        const imgs = (currentModalNewsItem.images && currentModalNewsItem.images.length > 0)
          ? currentModalNewsItem.images
          : (currentModalNewsItem.coverImg ? [currentModalNewsItem.coverImg] : []);
        imgs.forEach(url => mediaList.push({ type: 'img', url }));
      }

      if (mediaList.length === 0) return;
      const startIdx = (typeof index === 'number') ? Math.max(0, Math.min(index, mediaList.length - 1)) : 0;
      openNewsLightbox(mediaList, startIdx, currentModalNewsItem.title);
    }

    function renderNewsLightboxSlide() {
      const mainImg = document.getElementById('nlb-main-img');
      const mainVideo = document.getElementById('nlb-main-video');
      const mainIframe = document.getElementById('nlb-main-iframe');
      const counter = document.getElementById('nlb-counter');
      const titleEl = document.getElementById('nlb-title');
      const prevBtn = document.getElementById('nlb-prev-btn');
      const nextBtn = document.getElementById('nlb-next-btn');

      if (!currentLightboxMedia || currentLightboxMedia.length === 0) return;

      const total = currentLightboxMedia.length;
      if (counter) {
        counter.textContent = `${currentLightboxIndex + 1} / ${total}`;
      }
      if (titleEl) {
        titleEl.textContent = currentLightboxTitle;
      }

      // Widoczność strzałek nawigacyjnych
      if (prevBtn) prevBtn.style.display = total > 1 ? 'flex' : 'none';
      if (nextBtn) nextBtn.style.display = total > 1 ? 'flex' : 'none';

      const item = currentLightboxMedia[currentLightboxIndex];
      if (item.type === 'video') {
        if (mainImg) {
          mainImg.style.display = 'none';
          mainImg.src = '';
        }
        if (item.isYt) {
          if (mainVideo) {
            try { mainVideo.pause(); } catch(e) {}
            mainVideo.style.display = 'none';
            mainVideo.src = '';
          }
          if (mainIframe) {
            mainIframe.style.display = 'block';
            if (location.protocol === 'file:') {
              mainIframe.removeAttribute('src');
              mainIframe.srcdoc = '<body style="margin:0;background:#000"><div style="position:relative;width:100vw;height:100vh">' + artbarYtFallbackHtml(item.src) + '</div></body>';
            } else {
              mainIframe.removeAttribute('srcdoc');
              mainIframe.src = item.src;
            }
          }
        } else {
          if (mainIframe) {
            mainIframe.style.display = 'none';
            mainIframe.src = '';
          }
          if (mainVideo) {
            mainVideo.style.display = 'block';
            if (mainVideo.src !== item.src && !mainVideo.src.endsWith(item.src)) {
              mainVideo.src = item.src;
              if (item.poster) mainVideo.poster = item.poster;
            }
            mainVideo.play().catch(() => {});
          }
        }
      } else {
        // Zdjęcie
        if (mainVideo) {
          try { mainVideo.pause(); } catch(e) {}
          mainVideo.style.display = 'none';
          mainVideo.src = '';
        }
        if (mainIframe) {
          mainIframe.style.display = 'none';
          mainIframe.src = '';
        }
        if (mainImg) {
          mainImg.style.display = 'block';
          mainImg.src = item.url;
        }
      }

      // Aktualizacja aktywnych miniatur w pasku Lightboxa
      updateNewsLightboxActiveThumb();
    }

    function renderNewsLightboxThumbs() {
      const thumbsBar = document.getElementById('nlb-thumbs-bar');
      if (!thumbsBar) return;
      thumbsBar.innerHTML = '';

      if (currentLightboxMedia.length <= 1) {
        thumbsBar.parentElement.style.display = 'none';
        return;
      }
      thumbsBar.parentElement.style.display = 'block';

      currentLightboxMedia.forEach((mediaItem, idx) => {
        const thumb = document.createElement('div');
        thumb.setAttribute('data-nlb-idx', String(idx));
        thumb.className = `relative w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 cursor-pointer shrink-0 transition-all ${
          idx === currentLightboxIndex
            ? 'border-[#FACB7D] scale-105 shadow-[0_0_12px_rgba(250,203,125,0.5)]'
            : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/40'
        }`;
        
        if (mediaItem.type === 'video') {
          const posterSrc = mediaItem.poster || (currentModalNewsItem ? currentModalNewsItem.coverImg : '') || '';
          thumb.innerHTML = `
            <div class="relative w-full h-full bg-black">
              ${posterSrc ? `<img src="${posterSrc}" alt="Miniatura wideo" class="w-full h-full object-cover">` : ''}
              <div class="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div class="w-6 h-6 rounded-full bg-[#FACB7D] text-black flex items-center justify-center shadow-md">
                  <svg class="w-3 h-3 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
              </div>
              <span class="absolute bottom-0.5 right-1 px-1 py-0.2 rounded bg-black/85 text-[#FACB7D] text-[8px] font-mono font-bold uppercase tracking-wider">Wideo</span>
            </div>
          `;
        } else {
          const imgUrl = mediaItem.url;
          thumb.innerHTML = `<img src="${imgUrl}" alt="Miniatura ${idx + 1}" class="w-full h-full object-cover" style="object-position: ${getImageObjectPosition(imgUrl)};">`;
        }

        thumb.addEventListener('click', (e) => {
          e.stopPropagation();
          currentLightboxIndex = idx;
          renderNewsLightboxSlide();
        });
        thumbsBar.appendChild(thumb);
      });
    }

    function updateNewsLightboxActiveThumb() {
      const thumbsBar = document.getElementById('nlb-thumbs-bar');
      if (!thumbsBar) return;
      thumbsBar.querySelectorAll('[data-nlb-idx]').forEach(th => {
        const idx = parseInt(th.getAttribute('data-nlb-idx'), 10);
        if (idx === currentLightboxIndex) {
          th.className = 'relative w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 border-[#FACB7D] scale-105 shadow-[0_0_12px_rgba(250,203,125,0.5)] cursor-pointer shrink-0 transition-all';
          th.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
          th.className = 'relative w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 border-white/10 opacity-60 hover:opacity-100 hover:border-white/40 cursor-pointer shrink-0 transition-all';
        }
      });
    }

    function navNewsLightbox(direction) {
      if (!currentLightboxMedia || currentLightboxMedia.length <= 1) return;
      currentLightboxIndex = (currentLightboxIndex + direction + currentLightboxMedia.length) % currentLightboxMedia.length;
      renderNewsLightboxSlide();
    }

    function closeNewsLightbox() {
      const nlb = document.getElementById('news-lightbox');
      if (nlb) nlb.classList.add('hidden');

      // Zatrzymanie odtwarzaczy w Lightboxie
      const mainVideo = document.getElementById('nlb-main-video');
      if (mainVideo) {
        try { mainVideo.pause(); mainVideo.src = ''; } catch(e) {}
      }
      const mainIframe = document.getElementById('nlb-main-iframe');
      if (mainIframe) {
        mainIframe.src = '';
      }

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      // Jeśli modal wpisu jest wciąż otwarty, nie odblokowuj scrolla całego okna
      const newsModal = document.getElementById('news-modal-backdrop');
      if (newsModal && !newsModal.classList.contains('hidden')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }

    function onNewsLightboxBackdropClick(event) {
      // Zamknięcie po kliknięciu w tło wokół zdjęcia / wideo
      if (event.target.id === 'nlb-main-img' || 
          event.target.id === 'nlb-main-video' || 
          event.target.id === 'nlb-main-iframe' || 
          event.target.closest('button') || 
          event.target.closest('video') || 
          event.target.closest('iframe') || 
          event.target.closest('#nlb-thumbs-bar')) return;
      closeNewsLightbox();
    }

    // Przycisk pełnego ekranu w Lightboxie
    const nlbFullscreenBtn = document.getElementById('nlb-fullscreen-btn');
    if (nlbFullscreenBtn) {
      nlbFullscreenBtn?.addEventListener('click', () => {
        const nlb = document.getElementById('news-lightbox');
        if (!document.fullscreenElement) {
          if (nlb && nlb.requestFullscreen) {
            nlb.requestFullscreen().catch(() => {});
          } else if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        }
      });
    }

    // Klawiatura dla Lightboxa i modala aktualności (Left/Right nawiguje między wydarzeniami!)
    window.addEventListener('keydown', (e) => {
      const nlb = document.getElementById('news-lightbox');
      const isLbOpen = nlb && !nlb.classList.contains('hidden');
      const modal = document.getElementById('news-modal-backdrop');
      const isModalOpen = modal && !modal.classList.contains('hidden');

      if (e.key === 'Escape') {
        if (isLbOpen) {
          closeNewsLightbox();
        } else if (isModalOpen) {
          closeNewsModal();
        }
      } else if (isLbOpen) {
        if (e.target && e.target.tagName === 'VIDEO') return;
        if (e.key === 'ArrowLeft') navNewsLightbox(-1);
        else if (e.key === 'ArrowRight') navNewsLightbox(1);
      } else if (isModalOpen) {
        if (e.target && e.target.tagName === 'VIDEO') return;
        if (e.key === 'ArrowLeft') navigateNewsModal(-1);
        else if (e.key === 'ArrowRight') navigateNewsModal(1);
      }
    });

    // Obsługa gestów swipe na telefonie
    let nlbTouchStartX = 0;
    const nlbElement = document.getElementById('news-lightbox');
    if (nlbElement) {
      nlbElement?.addEventListener('touchstart', (e) => {
        nlbTouchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      nlbElement?.addEventListener('touchend', (e) => {
        if (e.target && (e.target.closest('video') || e.target.closest('iframe') || e.target.closest('#nlb-thumbs-bar'))) return;
        const nlbTouchEndX = e.changedTouches[0].screenX;
        const diff = nlbTouchEndX - nlbTouchStartX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) navNewsLightbox(-1); // Swipe w prawo -> poprzednie
          else navNewsLightbox(1);          // Swipe w lewo -> następne
        }
      }, { passive: true });
    }

    window.toggleNewsVideoFullscreen = function() {
      const v = document.getElementById('news-modal-video-player');
      if (!v) return;
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        if (v.requestFullscreen) {
          v.requestFullscreen();
        } else if (v.webkitRequestFullscreen) {
          v.webkitRequestFullscreen();
        } else if (v.msRequestFullscreen) {
          v.msRequestFullscreen();
        }
      }
    };

    function closeNewsModal() {
      const backdrop = document.getElementById('news-modal-backdrop');
      if (backdrop) backdrop.classList.add('hidden');
      const opener = newsOpener;
      newsOpener = undefined;
      if (opener?.tabIndex >= 0) opener.focus({ preventScroll: true });
      document.body.style.overflow = '';
      const videoIframe = document.getElementById('news-modal-video-iframe');
      if (videoIframe) videoIframe.src = '';
      const videoPlayer = document.getElementById('news-modal-video-player');
      if (videoPlayer) {
        try { videoPlayer.pause(); videoPlayer.removeAttribute('src'); videoPlayer.load(); } catch(e) {}
      }
      const galleryClr = document.getElementById('news-modal-gallery');
      if (galleryClr) {
        galleryClr.innerHTML = '';
        galleryClr.className = 'relative min-h-0 min-w-0';
        galleryClr.style.height = '';
      }
      nmGalleryItems = [];
      nmOpenToken++;

      // Zniszcz instancje Three.js w oknie news
      import('../3d/mds-bar-viewer.js?v=nozoom').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
      import('../3d/bar-presets-viewer.js?v=clean2').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});

      // Reset klas layoutu dla pewnosci po zamknieciu
      const bodyEl = document.getElementById('news-modal-body');
      if (bodyEl) {
        bodyEl.className = 'relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-rows-[minmax(0,1fr)] gap-6 lg:gap-10 p-5 sm:p-7 lg:p-9';
        bodyEl.scrollTop = 0;
      }
      const textCol = document.getElementById('news-modal-textcol');
      if (textCol) {
        textCol.className = 'min-h-0 overflow-y-auto scrollbar-thin pr-1 sm:pr-2.5';
        textCol.scrollTop = 0;
      }
    }
    window.openNewsModalById = openNewsModalById;
    window.closeNewsModal = closeNewsModal;


    
    const newsModalBackdrop = document.getElementById('news-modal-backdrop');
    if (newsModalBackdrop) {
      keepDialogFocus(newsModalBackdrop);
      newsModalBackdrop?.addEventListener('click', (e) => {
        if (e.target === newsModalBackdrop || e.target.id === 'news-modal-spatial-stage') {
          closeNewsModal();
        }
      });
    }

    // Obsługa gestu Swipe w oknie modala (płynne przełączanie wydarzeń gestem palca na telefonie)
    let modalTouchStartX = 0;
    let modalTouchStartY = 0;
    function getTouchPos(e) {
      if (!e.changedTouches || e.changedTouches.length === 0) return null;
      const t = e.changedTouches[0];
      const x = (typeof t.clientX === 'number' && t.clientX !== 0) ? t.clientX : (typeof t.screenX === 'number' && t.screenX !== 0 ? t.screenX : (t.clientX || t.screenX || 0));
      const y = (typeof t.clientY === 'number' && t.clientY !== 0) ? t.clientY : (typeof t.screenY === 'number' && t.screenY !== 0 ? t.screenY : (t.clientY || t.screenY || 0));
      return { x, y };
    }

    window.addEventListener('touchstart', (e) => {
      const nmb = document.getElementById('news-modal-backdrop');
      if (!nmb || nmb.classList.contains('hidden')) return;
      const nlb = document.getElementById('news-lightbox');
      if (nlb && !nlb.classList.contains('hidden')) return;

      // Całkowite zablokowanie swipe wydarzenia przy interakcji z modelami 3D, suwakami i kontrolkami
      if (e.target && e.target.closest('canvas, [id*="3d"], [class*="3d"], input[type="range"], button, a, #dept-bar-3d-section, #mds-canvas-wrapper, #presets-canvas-wrapper')) {
        modalTouchStartX = null;
        modalTouchStartY = null;
        return;
      }

      const pos = getTouchPos(e);
      if (!pos) return;
      modalTouchStartX = pos.x;
      modalTouchStartY = pos.y;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (modalTouchStartX === null || modalTouchStartY === null) return;
      const nmb = document.getElementById('news-modal-backdrop');
      if (!nmb || nmb.classList.contains('hidden')) return;
      const nlb = document.getElementById('news-lightbox');
      if (nlb && !nlb.classList.contains('hidden')) return;

      if (e.target && e.target.closest('canvas, [id*="3d"], [class*="3d"], input[type="range"], button, a, #dept-bar-3d-section, #mds-canvas-wrapper, #presets-canvas-wrapper')) {
        modalTouchStartX = null;
        modalTouchStartY = null;
        return;
      }

      const pos = getTouchPos(e);
      if (!pos) return;
      const diffX = pos.x - modalTouchStartX;
      const diffY = pos.y - modalTouchStartY;
      modalTouchStartX = null;
      modalTouchStartY = null;

      // Reaguj tylko na wyraźny gest horyzontalny (nie zaburzając pionowego scrollowania artykułu)
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
          navigateNewsModal(-1);
        } else {
          navigateNewsModal(1);
        }
      }
    }, { passive: true });

    // Inicjalizacja listy i karuzeli przy starcie
    function initNewsSection() {
      renderNewsCarousel();
      renderNewsButtonsList();
      syncNewsColumnsHeight();
      setTimeout(syncNewsColumnsHeight, 150);
      setTimeout(syncNewsColumnsHeight, 500);
    }

    window.addEventListener('load', syncNewsColumnsHeight);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initNewsSection);
    } else {
      initNewsSection();
    }

    // Podstrona Aktualności: link bezpośredni do wpisu, np. aktualnosci.html#xii-festiwal-whisky-na
    function openNewsFromHash() {
      const id = decodeURIComponent((location.hash || '').slice(1));
      if (!id || !Array.isArray(artbarNewsDatabase)) return;
      if (artbarNewsDatabase.some(n => n.id === id)) openNewsModalById(id);
    }
    if (document.body && document.body.dataset.page === 'aktualnosci') {
      window.addEventListener('load', openNewsFromHash);
      window.addEventListener('hashchange', openNewsFromHash);
    }

