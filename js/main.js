(function () {
    "use strict";

    // Sticky Navbar
    const navbar = document.querySelector(".navbar");
    const onScroll = function () {
        if (!navbar) return;
        if (window.scrollY > 45) {
            navbar.classList.add("sticky-top", "shadow-sm");
        } else {
            navbar.classList.remove("sticky-top", "shadow-sm");
        }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Back to top button
    const backToTop = document.querySelector(".back-to-top");
    if (backToTop) {
        const toggleBackToTop = function () {
            if (window.scrollY > 100) {
                backToTop.classList.add("is-visible");
            } else {
                backToTop.classList.remove("is-visible");
            }
        };
        window.addEventListener("scroll", toggleBackToTop, { passive: true });
        toggleBackToTop();

        backToTop.addEventListener("click", function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Subtle scroll-reveal via native IntersectionObserver (replaces WOW.js)
    const revealEls = document.querySelectorAll(".wow, .reveal-on-scroll");
    if ("IntersectionObserver" in window && revealEls.length > 0) {
        const observer = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-revealed");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
        );
        revealEls.forEach(function (el) {
            el.classList.add("reveal-ready");
            observer.observe(el);
        });
    } else {
        revealEls.forEach(function (el) {
            el.classList.add("is-revealed");
        });
    }

    // Contact forms: deliver via FormSubmit AJAX endpoint (static-host compatible),
    // with inline status feedback and mailto fallback if offline/blocked.
    document.querySelectorAll(".contact-mail-form").forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const formData = new FormData(form);
            const recipient = "kairon@kairontechnology.com";
            const name = (formData.get("name") || "").toString().trim();
            const companyRole = (formData.get("company_role") || "").toString().trim();
            const email = (formData.get("email") || "").toString().trim();
            const phone = (formData.get("phone") || "").toString().trim();
            const sector = (formData.get("sector") || "").toString().trim();
            const service = (formData.get("service") || "").toString().trim();
            const teamSize = (formData.get("team_size") || "").toString().trim();
            const subjectField = (formData.get("subject") || "").toString().trim();
            const message = (formData.get("message") || "").toString().trim();
            const privacyCheckbox = form.querySelector('input[name="privacy_accepted"]');
            const source = (formData.get("source") || "Formulario web").toString().trim();
            const baseSubject = form.getAttribute("data-mail-subject") || "Consulta desde la web";
            const submitButton = form.querySelector('[type="submit"]');
            const originalButtonText = submitButton ? submitButton.textContent : "";

            let statusEl = form.querySelector(".form-status-msg");
            if (!statusEl) {
                statusEl = document.createElement("div");
                statusEl.className = "form-status-msg mt-3 small fw-semibold";
                statusEl.setAttribute("role", "status");
                statusEl.setAttribute("aria-live", "polite");
                form.appendChild(statusEl);
            }

            const showStatus = function (text, isError) {
                statusEl.classList.remove("text-success", "text-danger", "text-white", "bg-dark", "p-2", "rounded");
                if (isError) {
                    statusEl.classList.add("text-danger");
                } else {
                    statusEl.classList.add("text-success");
                }
                if (form.closest(".bg-primary")) {
                    statusEl.classList.remove("text-success", "text-danger");
                    statusEl.classList.add("text-white", "bg-dark", "p-2", "rounded");
                }
                statusEl.textContent = text;
            };

            // Validate required fields that exist in the form
            const requiredFields = [
                { key: "name", value: name },
                { key: "company_role", value: companyRole },
                { key: "phone", value: phone },
                { key: "service", value: service }
            ];
            const missing = requiredFields.filter(function (f) {
                return form.elements[f.key] && !f.value;
            });

            if (missing.length > 0 || (form.elements.message && !message)) {
                showStatus("Por favor, completa todos los campos obligatorios antes de enviar.", true);
                return;
            }

            if (privacyCheckbox && !privacyCheckbox.checked) {
                showStatus("Debes aceptar la Política de Privacidad antes de enviar la solicitud.", true);
                return;
            }

            const subjectParts = [subjectField || service || baseSubject, companyRole || name].filter(Boolean);
            const bodyLines = [
                "Nombre y apellidos: " + name,
                companyRole ? "Empresa y cargo: " + companyRole : "",
                email ? "Email: " + email : "",
                phone ? "Teléfono / WhatsApp: " + phone : "",
                sector ? "Sector o situación: " + sector : "",
                service ? "Interés principal: " + service : "",
                teamSize ? "Tamaño de equipo: " + teamSize : "",
                "Origen: " + source,
                message ? "\nDetalle adicional:\n" + message : ""
            ].filter(function (line) {
                return line !== "";
            });

            const openMailDraft = function () {
                showStatus("No se pudo enviar automáticamente. Abriendo tu cliente de correo...", true);
                window.location.href =
                    "mailto:" +
                    recipient +
                    "?subject=" +
                    encodeURIComponent(subjectParts.join(" - ")) +
                    "&body=" +
                    encodeURIComponent(bodyLines.join("\n"));
            };

            formData.append("_subject", "Kairon - " + subjectParts.join(" - "));
            formData.append("_captcha", "false");
            formData.append("_template", "table");

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Enviando...";
            }
            statusEl.textContent = "";

            fetch("https://formsubmit.co/ajax/" + recipient, {
                method: "POST",
                body: formData,
                headers: {
                    Accept: "application/json"
                }
            })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error("server-error");
                    }
                    return response.json();
                })
                .then(function (result) {
                    if (result.success === false || result.success === "false") {
                        throw new Error("mail-error");
                    }
                    showStatus("Mensaje enviado correctamente. Te responderemos lo antes posible.", false);
                    form.reset();
                })
                .catch(function () {
                    openMailDraft();
                })
                .finally(function () {
                    if (submitButton) {
                        submitButton.disabled = false;
                        submitButton.textContent = originalButtonText;
                    }
                });
        });
    });
})();
