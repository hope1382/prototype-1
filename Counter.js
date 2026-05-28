/**
 * Counter.js
 * High-performance Vanilla JavaScript port of the React Bits <Counter /> Component.
 * Animates number digits with custom spring easing curves and supports IntersectionObserver trigger on scroll.
 */

class Counter {
  constructor(container, options = {}) {
    if (!container) return;
    this.container = container;

    this.options = {
      value: options.value !== undefined ? options.value : 0,
      fontSize: options.fontSize || 24,
      padding: options.padding || 0,
      gap: options.gap !== undefined ? options.gap : 2,
      textColor: options.textColor || "inherit",
      fontWeight: options.fontWeight || "bold",
      gradientHeight: options.gradientHeight !== undefined ? options.gradientHeight : 8,
      gradientFrom: options.gradientFrom || "rgba(27, 23, 42, 0.45)", // Default matching glass-card background
      suffix: options.suffix || "",
      triggerOnScroll: options.triggerOnScroll !== undefined ? options.triggerOnScroll : true,
      ...options
    };

    this.height = this.options.fontSize + this.options.padding;
    this.places = this.options.places || this.detectPlaces(this.options.value);

    this.init();
  }

  detectPlaces(val) {
    const str = val.toString();
    const hasDot = str.indexOf('.') !== -1;
    const parts = str.split('.');
    
    const integerPart = parts[0];
    const decimalPart = parts[1] || '';

    const places = [];
    // Integer positions: higher power to lower power (e.g. 10, 1)
    for (let i = 0; i < integerPart.length; i++) {
      places.push(Math.pow(10, integerPart.length - i - 1));
    }
    
    if (hasDot) {
      places.push('.');
      // Decimal positions: tenths, hundredths (e.g. 0.1, 0.01)
      for (let i = 0; i < decimalPart.length; i++) {
        places.push(Math.pow(10, -(i + 1)));
      }
    }
    return places;
  }

  init() {
    // Clear and prepare container
    this.container.innerHTML = "";
    this.container.classList.add("counter-container");
    this.container.style.fontSize = `${this.options.fontSize}px`;
    this.container.style.color = this.options.textColor;
    this.container.style.fontWeight = this.options.fontWeight;
    this.container.style.height = `${this.height}px`;
    this.container.style.display = "inline-flex";
    this.container.style.alignItems = "center";

    // Setup track wrapper
    this.counterEl = document.createElement("span");
    this.counterEl.className = "counter-counter";
    this.counterEl.style.gap = `${this.options.gap}px`;
    this.counterEl.style.height = `${this.height}px`;

    this.digitElements = [];

    this.places.forEach(place => {
      const digitCol = document.createElement("span");
      digitCol.className = "counter-digit";
      digitCol.style.height = `${this.height}px`;
      
      if (place === '.') {
        const dotSpan = document.createElement("span");
        dotSpan.className = "counter-separator";
        dotSpan.textContent = ".";
        dotSpan.style.display = "inline-block";
        dotSpan.style.height = `${this.height}px`;
        dotSpan.style.lineHeight = `${this.height}px`;
        digitCol.appendChild(dotSpan);
        digitCol.style.width = "fit-content";
      } else {
        const track = document.createElement("span");
        track.className = "counter-track";
        
        // Custom nonchalant spring effect: smooth fast drag with a minor deceleration bounce
        track.style.transition = "transform 1.8s cubic-bezier(0.19, 1, 0.22, 1)";
        track.style.height = `${this.height * 10}px`;
        track.style.display = "flex";
        track.style.flexDirection = "column";
        
        for (let i = 0; i < 10; i++) {
          const numberEl = document.createElement("span");
          numberEl.className = "counter-number";
          numberEl.style.height = `${this.height}px`;
          numberEl.style.lineHeight = `${this.height}px`;
          numberEl.textContent = i;
          track.appendChild(numberEl);
        }
        digitCol.appendChild(track);
        this.digitElements.push({ place, track });
      }
      this.counterEl.appendChild(digitCol);
    });

    this.container.appendChild(this.counterEl);

    // Append custom suffix if provided (e.g. "k")
    if (this.options.suffix) {
      const suffixEl = document.createElement("span");
      suffixEl.className = "counter-suffix";
      suffixEl.textContent = this.options.suffix;
      suffixEl.style.height = `${this.height}px`;
      suffixEl.style.lineHeight = `${this.height}px`;
      suffixEl.style.marginLeft = "2px";
      this.container.appendChild(suffixEl);
    }

    // Append gradient overlay container
    const gradContainer = document.createElement("span");
    gradContainer.className = "gradient-container";
    
    const topGrad = document.createElement("span");
    topGrad.className = "top-gradient";
    topGrad.style.height = `${this.options.gradientHeight}px`;
    topGrad.style.background = `linear-gradient(to bottom, ${this.options.gradientFrom}, transparent)`;

    const bottomGrad = document.createElement("span");
    bottomGrad.className = "bottom-gradient";
    bottomGrad.style.height = `${this.options.gradientHeight}px`;
    bottomGrad.style.background = `linear-gradient(to top, ${this.options.gradientFrom}, transparent)`;

    gradContainer.appendChild(topGrad);
    gradContainer.appendChild(bottomGrad);
    this.container.appendChild(gradContainer);

    // Initial position at 0
    this.updatePosition(0);

    if (this.options.triggerOnScroll) {
      this.setupIntersectionObserver();
    } else {
      setTimeout(() => this.updatePosition(this.options.value), 200);
    }
  }

  setupIntersectionObserver() {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Trigger nonchalant slide animation
          this.updatePosition(this.options.value);
        } else {
          // Reset to 0 when scrolled away, enabling replay
          this.updatePosition(0);
        }
      });
    }, { threshold: 0.1 });
    this.observer.observe(this.container);
  }

  updatePosition(targetVal) {
    this.digitElements.forEach(({ place, track }) => {
      // Extract exact single digit matching this base place value
      const scaled = targetVal / place;
      const digitValue = Math.floor(Math.round(scaled * 1000000) / 1000000) % 10;
      const boundedDigit = Math.max(0, Math.min(9, Math.abs(digitValue)));
      
      const yOffset = -boundedDigit * this.height;
      track.style.transform = `translateY(${yOffset}px)`;
    });
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

window.Counter = Counter;
