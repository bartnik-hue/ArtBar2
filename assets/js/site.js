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
          src: 'assets/images/aktualnosci/bary-mds/bary-mds-video.mp4?v=cut1',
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
          'assets/images/dzialy/bar-3.webp',
          'assets/images/dzialy/bar-4.webp'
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
        photos: ['assets/images/dzialy/logistyka-1.webp']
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

    // Fabryka Lodu: plansza z piktogramem unosi się nad kostkami 3D (paralaksa myszy i przewijania)
    (function initPlankParallax() {
      if (!modalBackdrop || !modalIconWrap) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let mx = 0, my = 0, raf = 0;
      const apply = () => {
        raf = 0;
        if (modalBackdrop.dataset.dept !== 'fabryka-lodu') { modalIconWrap.style.removeProperty('--plx'); modalIconWrap.style.removeProperty('--ply'); return; }
        const sy = modalBackdrop.scrollTop;
        modalIconWrap.style.setProperty('--plx', (-mx * 18).toFixed(1) + 'px');
        modalIconWrap.style.setProperty('--ply', (-my * 12 + sy * 0.14).toFixed(1) + 'px');
      };
      const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
      modalBackdrop.addEventListener('mousemove', (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
        queue();
      }, { passive: true });
      modalBackdrop.addEventListener('scroll', queue, { passive: true });
    })();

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

    // Piktogramy korzyści (wersja liniowa płaska), wg działu i kolejności korzyści
    const DEPT_PIKTO = {"pencil": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.2 52.2L44.2 28.2L35.8 19.8L11.8 43.8z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M10 54L14 42 22 50z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M36 28l8 8\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M40 24l6-6a4 4 0 0 1 6 0l2 2a4 4 0 0 1 0 6l-6 6\" fill=\"none\" stroke=\"currentColor\"/></svg>", "shield": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 5L11 13v16c0 14 9 23 21 29 12-6 21-15 21-29V13z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M22 33l8 8 14-16\" fill=\"none\" stroke=\"currentColor\"/></svg>", "fingerprint": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 46c0-14 6-24 14-24s14 10 14 24\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M25 52c-2-8-2-14 0-20 2-5 5-7 7-7s5 3 6 8c1 6 1 14-1 22\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M32 54c-2-6-2-12-1-17\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M12 40c0-18 9-30 20-30s20 12 20 30\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M52 44c0 4-1 8-2 10\" fill=\"none\" stroke=\"currentColor\"/></svg>", "link": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 22h12a10 10 0 0 1 10 10v0a10 10 0 0 1 -10 10h-12a10 10 0 0 1 -10 -10v0a10 10 0 0 1 10 -10z\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M36 22h12a10 10 0 0 1 10 10v0a10 10 0 0 1 -10 10h-12a10 10 0 0 1 -10 -10v0a10 10 0 0 1 10 -10z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "person": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 58c0-13 9-21 22-21s22 8 22 21z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M22 21a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M23 49l6 6 11-11\" fill=\"none\" stroke=\"currentColor\"/></svg>", "arrows4": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 32L52 12M52.0 12.0L43.0 12.8M52.0 12.0L51.2 21.0\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M32 32L12 12M12.0 12.0L12.8 21.0M12.0 12.0L21.0 12.8\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M32 32L12 52M12.0 52.0L21.0 51.2M12.0 52.0L12.8 43.0\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M32 32L52 52M52.0 52.0L51.2 43.0M52.0 52.0L43.0 51.2\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M27 32a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/></svg>", "stopwatch": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M26 6h12M32 6v8\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M10 37a22 22 0 1 0 44 0a22 22 0 1 0 -44 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M32 37V24M32 37l9 7\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M50 14l4 4\" fill=\"none\" stroke=\"currentColor\"/></svg>", "glass": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 34v20M21 54h22\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M9 11h46L32 34z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M32 14.5L33.95 19.05L38.5 21L33.95 22.95L32 27.5L30.05 22.95L25.5 21L30.05 19.05z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "gear": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M50.8 29.0L57.9 29.3L57.9 34.7L50.8 35.0L47.4 43.2L52.2 48.4L48.4 52.2L43.2 47.4L35.0 50.8L34.7 57.9L29.3 57.9L29.0 50.8L20.8 47.4L15.6 52.2L11.8 48.4L16.6 43.2L13.2 35.0L6.1 34.7L6.1 29.3L13.2 29.0L16.6 20.8L11.8 15.6L15.6 11.8L20.8 16.6L29.0 13.2L29.3 6.1L34.7 6.1L35.0 13.2L43.2 16.6L48.4 11.8L52.2 15.6L47.4 20.8z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M24 32a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "hub": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 32L14 16M32 32L50 16M32 32L32 55\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M8 16a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M44 16a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M26 55a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M22 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M28.5 32a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "chart": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 36h11a1 1 0 0 1 1 1v18a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-18a1 1 0 0 1 1 -1z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M26 24h11a1 1 0 0 1 1 1v30a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-30a1 1 0 0 1 1 -1z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M43 10h11a1 1 0 0 1 1 1v44a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-44a1 1 0 0 1 1 -1z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M5 59h54\" fill=\"none\" stroke=\"currentColor\"/></svg>", "truck": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 15h31a2 2 0 0 1 2 2v23a2 2 0 0 1 -2 2h-31a2 2 0 0 1 -2 -2v-23a2 2 0 0 1 2 -2z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M38 24h11l11 10v8H38z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M11.5 46a5.5 5.5 0 1 0 11.0 0a5.5 5.5 0 1 0 -11.0 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M15 46a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M42.5 46a5.5 5.5 0 1 0 11.0 0a5.5 5.5 0 1 0 -11.0 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M46 46a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "calendar": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6v12M44 6v12\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M12 12h40a4 4 0 0 1 4 4v36a4 4 0 0 1 -4 4h-40a4 4 0 0 1 -4 -4v-36a4 4 0 0 1 4 -4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M8 26h48M21 41l7 7 15-15\" fill=\"none\" stroke=\"currentColor\"/></svg>", "leaf": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 54C10 28 28 10 55 9c0 27-17 45-45 45z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M12 52L42 22\" fill=\"none\" stroke=\"currentColor\"/></svg>", "coinarrow": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 24a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M15 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M48 28v26M39 45l9 10 9-10\" fill=\"none\" stroke=\"currentColor\"/></svg>", "clock": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 32a26 26 0 1 0 52 0a26 26 0 1 0 -52 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M32 16v16l11 7\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M29.5 32a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "pin": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 5a19 19 0 0 0-19 19c0 15 19 35 19 35s19-20 19-35A19 19 0 0 0 32 5z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M25 24a7 7 0 1 0 14 0a7 7 0 1 0 -14 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "headset": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 38v-6a20 20 0 0 1 40 0v6\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M11 34h3a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-3a4 4 0 0 1 -4 -4v-10a4 4 0 0 1 4 -4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M50 34h3a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-3a4 4 0 0 1 -4 -4v-10a4 4 0 0 1 4 -4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M52 52v1a6 6 0 0 1-6 6H36\" fill=\"none\" stroke=\"currentColor\"/></svg>", "umbrella": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 10V5\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M32 33v19a5 5 0 0 1-10 0\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M8 34A24 24 0 0 1 56 34Q50 28 44 34Q38 28 32 34Q26 28 20 34Q14 28 8 34z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/></svg>", "eye": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 32C14 14 50 14 61 32C50 50 14 50 3 32z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M21 32a11 11 0 1 0 22 0a11 11 0 1 0 -22 0z\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M27.5 32a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/></svg>", "people": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 52c0-9 4-14 11-14 3 0 5 1 7 2v12z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M62 52c0-9-4-14-11-14-3 0-5 1-7 2v12z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M7 28a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M45 28a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M18 56c0-12 5-19 14-19s14 7 14 19z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M24 22a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/></svg>", "cycle": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13.2 25.2A20 20 0 0 1 49.3 22.0M49.3 22.0L49.6 14.0M49.3 22.0L42.3 18.2\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M50.8 38.8A20 20 0 0 1 14.7 42.0M14.7 42.0L14.4 50.0M14.7 42.0L21.7 45.8\" fill=\"none\" stroke=\"currentColor\"/></svg>", "medal": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 4h11l6 20-9 4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M48 4H37l-6 20 9 4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M14 40a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M32 31L34.7 37.3L41 40L34.7 42.7L32 49L29.3 42.7L23 40L29.3 37.3z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "thermo": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M24 38V13a8 8 0 0 1 16 0v25a13 13 0 1 1-16 0z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M32 18v26\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M27 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z\" fill=\"none\" stroke=\"currentColor\"/></svg>", "checklist": "<svg class=\"dept-pk\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 64 64\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 8h32a4 4 0 0 1 4 4v42a4 4 0 0 1 -4 4h-32a4 4 0 0 1 -4 -4v-42a4 4 0 0 1 4 -4z\" fill=\"var(--d-pk-bg,#0A0A0A)\" stroke=\"currentColor\"/><path d=\"M20 23l3 3 6-7M33 23h11M20 37l3 3 6-7M33 37h11M20 49h5M33 49h11\" fill=\"none\" stroke=\"currentColor\"/></svg>"};
    const DEPT_BENEFIT_ICONS = {
      'art': ["pencil", "shield", "fingerprint", "link", "person"],
      'bar': ["arrows4", "stopwatch", "glass", "gear", "hub"],
      'produkcja': ["hub", "chart", "truck", "calendar", "person", "leaf"],
      'logistyka': ["coinarrow", "clock", "pin", "truck", "headset"],
      'namioty': ["umbrella", "eye", "arrows4", "people", "stopwatch"],
      'fabryka-lodu': ["cycle", "medal", "thermo", "checklist", "chart", "hub"]
    };
    function deptPk(id, i) {
      const k = (DEPT_BENEFIT_ICONS[id] || [])[i];
      return k && DEPT_PIKTO[k] ? '<span class="dept-pk-wrap">' + DEPT_PIKTO[k] + '</span>' : '';
    }
    // Znak wodny z czterech kresek po prawej stronie wiersza korzyści
    function deptWm() {
      const hs = [64, 48, 30, 14];
      return '<svg class="dept-wm" width="90" height="70" viewBox="0 0 90 70" fill="none" aria-hidden="true" focusable="false">' + hs.map((h, i) => '<line x1="' + (10 + 24 * i) + '" y1="68" x2="' + (10 + 24 * i) + '" y2="' + (68 - h) + '" stroke="#FACB7D" stroke-width="2" stroke-linecap="square"/>').join('') + '</svg>';
    }
    // Ozdobniki list (motyw kresek ArtBar): podziałka pod wierszem korzyści, miniaturowa podziałka jako punktator usług, kreska w węźle procesu.
    function deptDash(kind) {
      return '<svg class="dept-ico dept-dash dept-dash-' + kind + '" viewBox="0 0 24 8" fill="none" stroke-linecap="round" preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false"><path d="M2 4H22"/></svg>';
    }
    // Punktator usług: cztery kreski o malejącej wysokości
    function deptBars() {
      const hs = [15, 11, 7, 3];
      return '<svg class="dept-ico dept-bars" viewBox="0 0 34 20" fill="none" stroke-linecap="round" aria-hidden="true" focusable="false">' + hs.map((h, i) => '<path d="M' + (4 + 8 * i) + ' 18V' + (18 - h) + '"/>').join('') + '</svg>';
    }
    // Podziałka pod wierszem korzyści: grupa 4 kresek z lewej + linia na całą szerokość
    function deptRule() {
      const hs = [28, 21, 13, 6], H = 34, base = H - 3;
      const bars = hs.map((h, i) => `<line class="dr-t" x1="${18 * (i + 1)}" y1="${base}" x2="${18 * (i + 1)}" y2="${base - h}" stroke="#FACB7D" stroke-width="1.3" stroke-linecap="square"/>`).join('');
      return `<div class="dept-rule" aria-hidden="true"><svg class="dr-ticks" width="78" height="${H}" viewBox="0 0 78 ${H}" fill="none">${bars}</svg><span class="dr-ln"></span></div>`;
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
      document.querySelectorAll('#modal-services-list .dept-service-item').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
        el.insertAdjacentHTML('afterbegin', '<span class="dept-ico-wrap dept-srv-bars">' + deptBars() + '</span>');
      });
      document.querySelectorAll('#modal-benefits-list .dept-benefit-card').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
      });
      const scaleCards = document.querySelectorAll('#modal-scale-list .dept-scale-card');
      scaleCards.forEach((el, i) => {
        if (el.querySelector('.dept-orn')) return;
        const t = el.querySelector('.dept-scale-title');
        if (t && !el.querySelector('.dept-orn')) t.insertAdjacentHTML('afterend', '<span class="dept-orn" aria-hidden="true"></span>');
      });
      const gal = document.getElementById('modal-gallery');
      if (gal) {
        const count = gal.children.length;
        gal.style.setProperty('--dept-photos', count === 4 ? 2 : Math.min(3, count || 1));
      }
      const flow = document.getElementById('modal-workflow-list');
      if (flow) flow.style.setProperty('--dept-steps', flow.children.length || 1);
      document.querySelectorAll('#modal-workflow-list .dept-workflow-card').forEach((el, i) => {
        if (el.querySelector('.dept-ico')) return;
        const body = el.firstElementChild || el;
        body.insertAdjacentHTML('afterbegin', '<span class="dept-flow-node">' + deptBars() + '</span>');
      });
    }

    // ══════════════════════════════════════════════════════════════
    // RUCH OKNA DZIAŁU (Struq, język „cut”): kreska rysuje, maska tnie, bez zanikania.
    // Świeża kreska jest pomarańczowa i stygnie do złota. Przy ograniczeniu animacji nic się nie dzieje.
    // ══════════════════════════════════════════════════════════════
    const DEPT_EASE = 'cubic-bezier(.7,0,.2,1)';
    let deptMotionIO = null;
    let deptFlowRaf = 0;

    // Animacje wejścia elementów okna działu (rysowanie, cięcie, kaskada) wyłączone: zostaje sam krótki fade okna.
    function deptMotionOn() { return false; }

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
          benefitsList.innerHTML = dept.benefits.map((b, bi) => dept.lineFrames ? `
            <div class="dept-benefit-card dept-frame-card group/benefit relative flex flex-col justify-between">
              <div class="dept-frame-body-benefit flex-1 flex flex-col justify-start">
                <div class="dept-benefit-header flex items-center gap-2.5 mb-2">
                  <span class="dept-benefit-dot bg-[#FACB7D] shrink-0 transition-transform duration-300"></span>
                  ${deptPk(dept.id, bi)}
                  <h4 class="dept-benefit-title font-bold text-white tracking-wide group-hover/benefit:text-[#FACB7D] transition-colors" style="font-family: 'Montserrat', sans-serif;">
                    ${b.title}
                  </h4>
                </div>
                <p class="dept-benefit-desc text-[#f5efe6]/80 font-light">
                  ${fixPolishOrphans(b.desc)}
                </p>
              </div>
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
          import('../3d/mds-bar-viewer.js?v=lite3').then(mod => {
            if (currentOpenDeptIdx === idx) {
              mod.mountMdsBarViewer(bar3dUnfoldMount);
            }
          }).catch(err => console.error('Blad montowania MDS Bar Viewer:', err));
        }
        if (bar3dPresetsMount) {
          import('../3d/bar-presets-viewer.js?v=lite5').then(mod => {
            if (currentOpenDeptIdx === idx) {
              mod.mountBarPresetsViewer(bar3dPresetsMount);
            }
          }).catch(err => console.error('Blad montowania Bar Presets Viewer:', err));
        }
      } else {
        if (bar3dSec) bar3dSec.classList.add('hidden');
        import('../3d/mds-bar-viewer.js?v=lite3').then(m => m.destroyMdsBarViewer()).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=lite5').then(m => m.destroyBarPresetsViewer()).catch(() => {});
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
          import('../3d/namiot-viewer.js?v=bg_v18lite').then(mod => {
            if (currentOpenDeptIdx === idx) {
              if (namiotBgMount) mod.mountNamiotBackground(namiotBgMount, 'assets/3d/namiot.glb?v=lite1');
              if (namiotMBgMount) mod.mountNamiotBackground(namiotMBgMount, 'assets/3d/namiotM.glb?v=lite1');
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
        import('../3d/namiot-viewer.js?v=bg_v18lite').then(m => m.destroyNamiotBackground()).catch(() => {});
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
      import('../3d/mds-bar-viewer.js?v=lite3').then(m => m.destroyMdsBarViewer()).catch(() => {});
      import('../3d/bar-presets-viewer.js?v=lite5').then(m => m.destroyBarPresetsViewer()).catch(() => {});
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
      import('../3d/namiot-viewer.js?v=bg_v18lite').then(m => m.destroyNamiotBackground()).catch(() => {});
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
        slug: 'targi-event-expo-poland-w-nadarzynie',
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
        slug: 'event-w-stylu-boho-dla-firmy-be-about-na-torze-sluzewiec',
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
        slug: 'xii-festiwal-whisky-na-hipodromie-w-sopocie',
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
        slug: 'wisloujscie-festival-2026-kompleksowa-produkcja-stref-barowych',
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
        slug: 'rap-poludnie-2026-strefa-barowa-od-pustego-placu-po-gotowy-bar',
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
        slug: 'nowe-namioty-stretch-300-m2-zadaszonej-przestrzeni-na-twoje-wydarzenie',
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
        slug: 'sikelia-di-terrazzino-w-warszawskim-koneserze',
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
        slug: 'before-festival-2026-kilkunastometrowe-bary-modulowe-od-art-bar',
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
        slug: 'barber-night-s6-profesjonalna-obsluga-strefy-barowej-w-butelkowni',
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
        slug: 'letni-bar-na-dachu-obsluga-eventu-firmowego-z-agencja-be-about',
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
/* ING-WSTRZYMANE (czekamy na zgode organizatora)       {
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
      }, */
      {
        id: 'strefa-barowa-dla-firmy',
        slug: 'piknik-firmowy-frontex-na-lotnisku-bemowo-bar-z-pelna-obsluga',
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
        slug: 'circoloco-warsaw-w-muzeum-palacu-krola-jana-iii-w-wilanowie',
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
        slug: 'art-bar-solutions-wygrywa-przetarg-na-kompleksowa-produkcje-festiwalu',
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
        slug: 'sikelia-di-terrazzino-w-pkin-w-warszawie',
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
        slug: 'ark-korolova-w-hali-expo-w-warszawie',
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
        slug: 'udzial-w-targach-fbe-w-expo-xxi-w-warszawie',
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
        slug: 'festivaland-2025-65-metrow-baru-i-kompleksowa-realizacja-na-sylwestra',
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
        slug: 'koncert-zabson-hollywood-smile-w-hali-expo-w-warszawie',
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
        slug: 'ark-the-blaze-w-hali-expo-w-warszawie',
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
        slug: 'koncert-coma-vip-na-tauron-arena-krakow',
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
        slug: 'secretos-rave-2025-strefa-barowa-w-palacu-kultury-i-nauki',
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
        slug: '30-lecie-impel-zig-wroclaw',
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
        slug: 'bary-mocti-na-gali-kobieta-roku-glamour-2025',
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
        slug: 'wisloujscie-festival-2025-wszystkie-strefy-barowe-w-naszych-rekach',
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
        slug: 'planteray-rum-na-festiwalu-whisky-w-sopocie',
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
        slug: 'neptun-calling-15-08-2025-podwodny-swiat-imprez-tematycznych-art-bar',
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
        slug: 'z-jastarni-do-krakowa-planteray-rum-na-better-bar-2025',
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
        slug: 'start-trasy-festiwalowej-z-planteray-rum-salt-wave-festival-jastarnia',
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
        slug: 'spirit-of-the-tribe-w-klubie-kaskada-w-warszawie',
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
        slug: 'produkcja-strefy-planteray',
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
        slug: 'live-nation-na-stadionie-narodowym-w-warszawie',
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
        slug: 'welcome-to-the-jungle-w-klubie-kaskada-w-warszawie',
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
/* ING-WSTRZYMANE (czekamy na zgode organizatora)       {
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
      }, */
      {
        id: 'bary-mds',
        slug: 'produkcja-mobilnych-barow-mds',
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
        videoUrl: 'assets/images/aktualnosci/bary-mds/bary-mds-video.mp4?v=cut1',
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
        slug: 'projekt-i-realizacja-bramy-wejsciowej-w-klubie-przyjazn',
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
        slug: 'riverlights-2025-oswietlenie-parady-statkow-na-wisle',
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
        slug: 'flamingo-party-w-klubie-kaskada-w-warszawie',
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
        slug: 'mlynowa-projekt-lokalu-sezonowego-w-bialymstoku',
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

    // Adres osobnej strony wpisu (generuje ją aktualizuj-aktualnosci.mjs)
    function newsPageUrl(item) {
      return 'aktualnosci/' + (item.slug || item.id) + '/';
    }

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
          // Każdy wpis ma własną stronę (SEO, linki do udostępniania)
          if (e.target.closest('a')) return;
          window.location.href = newsPageUrl(item);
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
            <a href="${newsPageUrl(item)}" draggable="false" aria-describedby="news-heading-${item.id}" class="inline-flex items-center gap-1.5 text-sm font-serif-luxury font-semibold text-[#FACB7D] group-hover:text-white transition-colors tracking-wide min-h-8 no-underline">
              <span>Zobacz pełen opis</span>
              <svg class="w-3.5 h-3.5 transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </a>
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
        const slideLink = slide.querySelector('a'); if (slideLink) slideLink.tabIndex = inView ? 0 : -1;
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
        import('../3d/mds-bar-viewer.js?v=lite3').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=lite5').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});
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
        const card = document.createElement('a');
        card.href = newsPageUrl(item);
        card.className = 'no-underline w-full text-left p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-[#FACB7D]/10 hover:border-[#FACB7D]/50 transition-all duration-200 group flex items-center gap-3 cursor-pointer select-none';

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

          import('../3d/mds-bar-viewer.js?v=lite3').then((mod) => {
            if (token !== nmOpenToken) return;
            mod.mountMdsBarViewer(document.getElementById('mds-3d-mount'));
          }).catch(err => {
            console.error('Blad montowania modulu 3D MDS:', err);
          });

          import('../3d/bar-presets-viewer.js?v=lite5').then((mod) => {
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
        import('../3d/mds-bar-viewer.js?v=lite3').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
        import('../3d/bar-presets-viewer.js?v=lite5').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});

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
      import('../3d/mds-bar-viewer.js?v=lite3').then(m => m.destroyMdsBarViewer(document.getElementById('mds-3d-mount'))).catch(() => {});
      import('../3d/bar-presets-viewer.js?v=lite5').then(m => m.destroyBarPresetsViewer(document.getElementById('mds-presets-3d-mount'))).catch(() => {});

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
      // Stare linki (aktualnosci.html#id) prowadzą teraz do osobnej strony wpisu
      const hit = artbarNewsDatabase.find(n => n.id === id || n.slug === id);
      if (hit) window.location.replace(newsPageUrl(hit));
    }
    if (document.body && document.body.dataset.page === 'aktualnosci') {
      window.addEventListener('load', openNewsFromHash);
      window.addEventListener('hashchange', openNewsFromHash);
    }

