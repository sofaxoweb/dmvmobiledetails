/* DMV Exotic Mobile Detailing - Interactive Javascript Logic */

document.addEventListener('DOMContentLoaded', () => {

    /* ====================================================
       1. Mobile Navigation Toggle Menu & Drawer
    ======================================================= */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    function toggleMobileMenu() {
        mobileMenuBtn.classList.toggle('active');
        mobileDrawer.classList.toggle('open');
        document.body.classList.toggle('no-scroll');
    }

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);

        // Close drawer when link clicked
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (mobileDrawer.classList.contains('open')) {
                    toggleMobileMenu();
                }
            });
        });
    }

    /* ====================================================
       2. Sticky Header Styling on Scroll
    ======================================================= */
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '8px 0';
            header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 10px 30px rgba(15, 23, 42, 0.05)';
        } else {
            header.style.padding = '0';
            header.style.backgroundColor = 'rgba(255, 255, 255, 0.85)';
            header.style.boxShadow = 'none';
        }
    });

    /* ====================================================
       3. Interactive Live Price Estimator
    ======================================================= */
    // Pricing matrix
    const basePrices = {
        full: { standard: 150, suv: 185 },
        interior: { standard: 50, suv: 80 },
        exterior: { standard: 50, suv: 80 }
    };

    // State parameters
    let currentCalcPackage = 'full';
    let currentCalcSize = 'standard';
    let selectedAddons = {};

    // Elements
    const pkgBtns = document.querySelectorAll('[data-calc-pkg]');
    const sizeBtns = document.querySelectorAll('[data-calc-size]');
    const addonChecks = document.querySelectorAll('.calc-addon-check');
    
    const basePriceText = document.getElementById('basePriceText');
    const addonsPriceText = document.getElementById('addonsPriceText');
    const calcTotalPrice = document.getElementById('calcTotalPrice');
    const discountedPriceText = document.getElementById('discountedPrice');
    const applyEstimateBtn = document.getElementById('applyEstimateBtn');

    // Select package toggle handler
    pkgBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            pkgBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCalcPackage = btn.getAttribute('data-calc-pkg');
            calculateCost();
        });
    });

    // Select size toggle handler
    sizeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            sizeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCalcSize = btn.getAttribute('data-calc-size');
            calculateCost();
        });
    });

    // Addon checkbox handler
    addonChecks.forEach(check => {
        check.addEventListener('change', () => {
            const addonId = check.getAttribute('data-addon-id');
            const addonCost = parseInt(check.value);
            
            if (check.checked) {
                selectedAddons[addonId] = addonCost;
            } else {
                delete selectedAddons[addonId];
            }
            calculateCost();
        });
    });

    // Core cost calculation
    function calculateCost() {
        const baseCost = basePrices[currentCalcPackage][currentCalcSize];
        
        let addonsCost = 0;
        for (const addonId in selectedAddons) {
            addonsCost += selectedAddons[addonId];
        }

        const totalCost = baseCost + addonsCost;
        const discountCost = Math.round(totalCost * 0.8); // 20% OFF first-time promo

        // Update DOM
        if (basePriceText) basePriceText.textContent = `$${baseCost}`;
        if (addonsPriceText) addonsPriceText.textContent = `$${addonsCost}`;
        if (calcTotalPrice) calcTotalPrice.textContent = `$${totalCost}`;
        if (discountedPriceText) discountedPriceText.textContent = `$${discountCost}`;
    }

    // Connect Package cards directly to the live estimator
    const selectPkgBtns = document.querySelectorAll('.select-package-btn');
    selectPkgBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pkgType = btn.getAttribute('data-package');
            
            // Toggle Calculator tab
            pkgBtns.forEach(b => {
                if (b.getAttribute('data-calc-pkg') === pkgType) {
                    b.click();
                }
            });
        });
    });

    // Apply Live Estimate configuration to the booking form
    if (applyEstimateBtn) {
        applyEstimateBtn.addEventListener('click', () => {
            // Select package in form dropdown
            const formPkgSelect = document.getElementById('servicePackage');
            if (formPkgSelect) {
                formPkgSelect.value = currentCalcPackage;
            }

            // Select vehicle size in form dropdown
            const formSizeSelect = document.getElementById('vehicleType');
            if (formSizeSelect) {
                formSizeSelect.value = currentCalcSize;
            }

            // Sync Addon checkboxes in booking form
            const formAddonChecks = document.querySelectorAll('#bookingForm input[name="addons"]');
            formAddonChecks.forEach(formCheck => {
                const addonId = formCheck.value;
                // If it is in the calculator's state, check it in the form
                const calcCheck = document.querySelector(`.calc-addon-check[data-addon-id="${addonId}"]`);
                if (calcCheck) {
                    formCheck.checked = calcCheck.checked;
                }
            });

            // Smooth scroll to booking section
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                
                // Pulse contact section header
                contactSection.style.transition = 'background-color 0.4s';
                contactSection.style.backgroundColor = 'rgba(2, 132, 199, 0.05)';
                setTimeout(() => {
                    contactSection.style.backgroundColor = '';
                }, 1200);
            }
        });
    }

    /* ====================================================
       4. Filterable Detailing Gallery
    ======================================================= */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryCards = document.querySelectorAll('.gallery-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('hidden');
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transition = 'opacity 0.4s ease-out';
                    }, 50);
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // Play/Pause videos on hover in gallery
    const galleryVideos = document.querySelectorAll('.gallery-video');
    galleryVideos.forEach(video => {
        const card = video.closest('.gallery-card');
        if (card) {
            card.addEventListener('mouseenter', () => {
                video.play().catch(err => console.log("Video play failed:", err));
            });
            card.addEventListener('mouseleave', () => {
                video.pause();
                video.currentTime = 0;
            });
        }
    });

    /* ====================================================
       5. Automated Testimonials Slider Carousel
    ======================================================= */
    const slides = document.querySelectorAll('.review-slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlideIndex = 0;
    let carouselTimer = null;

    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));

        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlideIndex = index;
    }

    function startCarouselTimer() {
        carouselTimer = setInterval(() => {
            let nextIndex = (currentSlideIndex + 1) % slides.length;
            showSlide(nextIndex);
        }, 5000);
    }

    if (slides.length > 0) {
        // Initialize carousel timer
        startCarouselTimer();

        // Dots click listener
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                clearInterval(carouselTimer);
                const index = parseInt(dot.getAttribute('data-index'));
                showSlide(index);
                startCarouselTimer();
            });
        });
    }

    /* ====================================================
       6. Booking Form - Address Input Display Helper
    ======================================================= */
    const serviceLocationSelect = document.getElementById('serviceLocation');
    const addressGroup = document.getElementById('addressGroup');
    const streetAddressInput = document.getElementById('streetAddress');

    if (serviceLocationSelect && addressGroup && streetAddressInput) {
        serviceLocationSelect.addEventListener('change', () => {
            if (serviceLocationSelect.value === 'mobile') {
                addressGroup.classList.remove('hidden');
                streetAddressInput.setAttribute('required', 'true');
            } else {
                addressGroup.classList.add('hidden');
                streetAddressInput.removeAttribute('required');
            }
        });
    }

    /* ====================================================
       7. Booking Request Form Submission Validation
    ======================================================= */
    const bookingForm = document.getElementById('bookingForm');
    const formSuccessMsg = document.getElementById('formSuccessMsg');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    
    // Outputs inside the success modal
    const successClientName = document.getElementById('successClientName');
    const successPackageText = document.getElementById('successPackageText');
    const successLocationText = document.getElementById('successLocationText');
    const successCostText = document.getElementById('successCostText');
    const successPhoneText = document.getElementById('successPhoneText');

    if (bookingForm && formSuccessMsg) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent standard submission

            // Read form input values
            const name = document.getElementById('clientName').value;
            const phone = document.getElementById('clientPhone').value;
            const size = document.getElementById('vehicleType').value;
            const packageVal = document.getElementById('servicePackage').value;
            const locVal = document.getElementById('serviceLocation').value;
            
            // Check addons
            const selectedAddonInputs = document.querySelectorAll('#bookingForm input[name="addons"]:checked');
            let addonsCost = 0;
            selectedAddonInputs.forEach(input => {
                const addonId = input.value;
                // Match with addon check inputs values
                const addonCalcCheck = document.querySelector(`.calc-addon-check[data-addon-id="${addonId}"]`);
                if (addonCalcCheck) {
                    addonsCost += parseInt(addonCalcCheck.value);
                }
            });

            // Calculate estimated price
            const baseCost = basePrices[packageVal][size];
            const finalEstimate = baseCost + addonsCost;
            const firstTimePrice = Math.round(finalEstimate * 0.8);

            // Populate text in Success modal
            if (successClientName) successClientName.textContent = name;
            
            let packageLabel = "Full Detail (Interior & Exterior)";
            if (packageVal === 'interior') packageLabel = "Interior Detail Only";
            if (packageVal === 'exterior') packageLabel = "Exterior Detail Only";
            if (successPackageText) successPackageText.textContent = packageLabel;

            let locationLabel = "Mobile Detail (We come to you)";
            if (locVal === 'arlington') locationLabel = "Arlington Location Drop-off";
            if (locVal === 'laurel') locationLabel = "Laurel Location Drop-off";
            if (successLocationText) successLocationText.textContent = locationLabel;

            if (successCostText) successCostText.textContent = `$${firstTimePrice} (Discounted Price)`;
            if (successPhoneText) successPhoneText.textContent = phone;

            // Show success screen popup
            formSuccessMsg.classList.add('show');
        });

        // Close success screen popup and reset form
        if (closeSuccessBtn) {
            closeSuccessBtn.addEventListener('click', () => {
                formSuccessMsg.classList.remove('show');
                bookingForm.reset();
                
                // Hide address by default again
                if (addressGroup && streetAddressInput) {
                    addressGroup.classList.remove('hidden');
                    streetAddressInput.setAttribute('required', 'true');
                }

                // Reset Estimator checkboxes and calculations
                const calcChecks = document.querySelectorAll('.calc-addon-check');
                calcChecks.forEach(c => c.checked = false);
                selectedAddons = {};
                
                // Trigger calc base reset
                pkgBtns.forEach(b => {
                    if (b.getAttribute('data-calc-pkg') === 'full') {
                        b.click();
                    }
                });
                sizeBtns.forEach(b => {
                    if (b.getAttribute('data-calc-size') === 'standard') {
                        b.click();
                    }
                });

                // Scroll back to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

});
