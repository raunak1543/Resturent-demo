;(() => {
  const form = document.getElementById("reservationForm")
  if (!form) return

  const messageEl = document.getElementById("formMessage")
  const modal = document.getElementById("reservationModal")
  const submitBtn = form.querySelector('button[type="submit"]')

  function showMessage(text, isError) {
    if (!messageEl) return
    messageEl.textContent = text
    messageEl.classList.toggle("error", !!isError)
    messageEl.classList.toggle("success", !isError)
  }

  function showModal() {
    if (!modal) return
    modal.classList.add("show")
    setTimeout(() => modal.classList.remove("show"), 3000)
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault()

    // Native validation for required fields / min-max
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const payload = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      date: form.date.value,
      time: form.time.value,
      guests: form.guests.value,
    }

    submitBtn.disabled = true
    const originalText = submitBtn.textContent
    submitBtn.textContent = "Reserving..."
    showMessage("", false)

    try {
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        showMessage(data.error || "Something went wrong. Please try again.", true)
        return
      }

      form.reset()
      showModal()
      showMessage("Your table has been reserved!", false)
    } catch {
      showMessage("Network error. Please check your connection and try again.", true)
    } finally {
      submitBtn.disabled = false
      submitBtn.textContent = originalText
    }
  })
})()
