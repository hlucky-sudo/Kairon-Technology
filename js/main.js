(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 45) {
            $('.navbar').addClass('sticky-top shadow-sm');
        } else {
            $('.navbar').removeClass('sticky-top shadow-sm');
        }
    });
    
    // Dropdown on mouse hover
    const $dropdown = $(".dropdown");
    const $dropdownToggle = $(".dropdown-toggle");
    const $dropdownMenu = $(".dropdown-menu");
    const showClass = "show";
    
    $(window).on("load resize", function() {
        if (this.matchMedia("(min-width: 992px)").matches) {
            $dropdown.hover(
            function() {
                const $this = $(this);
                $this.addClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "true");
                $this.find($dropdownMenu).addClass(showClass);
            },
            function() {
                const $this = $(this);
                $this.removeClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "false");
                $this.find($dropdownMenu).removeClass(showClass);
            }
            );
        } else {
            $dropdown.off("mouseenter mouseleave");
        }
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 100) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1500,
        dots: true,
        loop: true,
        center: true,
        responsive: {
            0:{
                items:1
            },
            576:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });


    // Vendor carousel
    $('.vendor-carousel').owlCarousel({
        loop: true,
        margin: 45,
        dots: false,
        loop: true,
        autoplay: true,
        smartSpeed: 1000,
        responsive: {
            0:{
                items:2
            },
            576:{
                items:4
            },
            768:{
                items:6
            },
            992:{
                items:8
            }
        }
    });


    // Contact forms: deliver via FormSubmit AJAX endpoint (static-host compatible),
    // with inline status feedback and mailto fallback if offline/blocked.
    $('.contact-mail-form').on('submit', function (event) {
        event.preventDefault();

        const form = this;
        const formData = new FormData(form);
        const recipient = 'kairon@kairontechnology.com';
        const name = (formData.get('name') || '').toString().trim();
        const email = (formData.get('email') || '').toString().trim();
        const service = (formData.get('service') || '').toString().trim();
        const subjectField = (formData.get('subject') || '').toString().trim();
        const message = (formData.get('message') || '').toString().trim();
        const source = (formData.get('source') || 'Formulario web').toString().trim();
        const baseSubject = form.getAttribute('data-mail-subject') || 'Consulta desde la web';
        const submitButton = $(form).find('[type="submit"]');
        const originalButtonText = submitButton.text();

        let $status = $(form).find('.form-status-msg');
        if ($status.length === 0) {
            $status = $('<div class="form-status-msg mt-3 small fw-semibold" role="status" aria-live="polite"></div>');
            $(form).append($status);
        }

        const showStatus = function (text, isError) {
            $status
                .removeClass('text-success text-danger')
                .addClass(isError ? 'text-danger' : 'text-success')
                .text(text);
        };

        if (!name || !email || !message || (form.elements.service && !service)) {
            showStatus('Por favor, completa los campos obligatorios antes de enviar.', true);
            return;
        }

        const subjectParts = [subjectField || service || baseSubject, name].filter(Boolean);
        const bodyLines = [
            'Nombre: ' + name,
            'Email: ' + email,
            service ? 'Necesidad: ' + service : '',
            'Origen: ' + source,
            '',
            'Mensaje:',
            message
        ].filter(function (line) {
            return line !== '';
        });

        const openMailDraft = function () {
            showStatus('No se pudo enviar automáticamente. Abriendo tu cliente de correo...', true);
            window.location.href = 'mailto:' + recipient
                + '?subject=' + encodeURIComponent(subjectParts.join(' - '))
                + '&body=' + encodeURIComponent(bodyLines.join('\n'));
        };

        formData.append('_subject', 'Kairon - ' + subjectParts.join(' - '));
        formData.append('_captcha', 'false');
        formData.append('_template', 'table');

        submitButton.prop('disabled', true).text('Enviando...');
        $status.text('');

        fetch('https://formsubmit.co/ajax/' + recipient, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('server-error');
                }
                return response.json();
            })
            .then(function (result) {
                if (result.success === false || result.success === 'false') {
                    throw new Error('mail-error');
                }
                showStatus('Mensaje enviado correctamente. Te responderemos lo antes posible.', false);
                form.reset();
            })
            .catch(function () {
                openMailDraft();
            })
            .finally(function () {
                submitButton.prop('disabled', false).text(originalButtonText);
            });
    });
    
})(jQuery);
