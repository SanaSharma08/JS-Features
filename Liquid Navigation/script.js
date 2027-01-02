
const navigation = document.getElementById("navigation");
const navBackground = document.getElementById("navBackground");
const navShape = document.getElementById("navShape");

const bubble = document.getElementById("bubble");
const bubbleIcon = document.getElementById("bubbleIcon");
const selectedPage = document.getElementById("selectedPage");

const navItems = [...document.querySelectorAll(".nav-item")];

let currentCenter = 0;
let animationFrame = null;

// Create the flexible navigation shape
function createNavPath(center) {
    const width = navigation.clientWidth;
    const height = navigation.clientHeight;

    const radius = 10;

    // Bubble radius (24px) + 2px gap
    const notchRadius = 26;

    // Width of the circular notch
    const notchWidth = 34;

    // Bottom of the circular cutout
    const depth = notchRadius;

    const left = Math.max(radius, center - notchWidth);
    const right = Math.min(width - radius, center + notchWidth);

    // Circular notch geometry
    const notchLeft = center - notchRadius;
    const notchRight = center + notchRadius;

    return `
        M ${radius} 0
        H ${left}

        C ${left + 8} 0,
          ${notchLeft} 0,
          ${notchLeft} 0

        A ${notchRadius} ${notchRadius}
          0 0 0
          ${notchRight} 0

        H ${width - radius}

        Q ${width} 0 ${width} ${radius}

        V ${height - radius}

        Q ${width} ${height} ${width - radius} ${height}

        H ${radius}

        Q 0 ${height} 0 ${height - radius}

        V ${radius}

        Q 0 0 ${radius} 0

        Z
    `;
}

// Draw initial shape
function updateShape(center) {
    navBackground.setAttribute(
        "viewBox",
        `0 0 ${navigation.clientWidth} ${navigation.clientHeight}`
    );

    navShape.setAttribute("d", createNavPath(center));
}

// Animate the deformation of the navigation bar
function animateShape(target) {

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    const start = currentCenter;
    const distance = target - start;

    const duration = 480;
    const startTime = performance.now();

    function animate(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Smooth easing
        const eased =
            1 - Math.pow(1 - progress, 3);

        currentCenter = start + distance * eased;

        updateShape(currentCenter);

        if (progress < 1) {
            animationFrame = requestAnimationFrame(animate);
        } else {
            currentCenter = target;
            updateShape(target);
            animationFrame = null;
        }
    }

    animationFrame = requestAnimationFrame(animate);
}

// Move bubble and update active item
function selectItem(item) {

    const target =
        item.offsetLeft + item.offsetWidth / 2;

    const direction = target > currentCenter
        ? "right"
        : "left";

    // Update active state
    navItems.forEach(nav => {
        nav.classList.remove("active");
        nav.removeAttribute("aria-current");
    });

    item.classList.add("active");
    item.setAttribute("aria-current", "page");

    // Update icon and label
    bubbleIcon.innerHTML =
        item.querySelector("svg").outerHTML;

    selectedPage.textContent = item.dataset.label;

    // Apply directional liquid movement
    bubble.classList.remove(
        "move-left",
        "move-right",
        "stretch-left",
        "stretch-right"
    );

    // Restart animation
    void bubble.offsetWidth;

    bubble.classList.add(`move-${direction}`);
    bubble.classList.add(`stretch-${direction}`);

    // Move bubble
    bubble.style.left = `${target}px`;

    // Deform navigation bar
    animateShape(target);

    // Clean up movement classes
    setTimeout(() => {
        bubble.classList.remove(
            "move-left",
            "move-right",
            "stretch-left",
            "stretch-right"
        );
    }, 500);
}

// Attach click listeners
navItems.forEach(item => {
    item.addEventListener("click", () => {
        selectItem(item);
    });
});

// Initialize
function initializeNavigation() {

    const activeItem =
        document.querySelector(".nav-item.active");

    currentCenter =
        activeItem.offsetLeft + activeItem.offsetWidth / 2;

    bubble.style.left = `${currentCenter}px`;

    bubbleIcon.innerHTML =
        activeItem.querySelector("svg").outerHTML;

    selectedPage.textContent = activeItem.dataset.label;

    updateShape(currentCenter);
}

initializeNavigation();

// Handle responsive resizing
window.addEventListener("resize", () => {
    initializeNavigation();
});
