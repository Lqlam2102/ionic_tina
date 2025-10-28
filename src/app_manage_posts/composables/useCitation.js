import { ref } from 'vue'

export function useCitation() {
  const citations = ref([])
  const isTracking = ref(false)

  // Bắt đầu theo dõi clipboard
  const startTracking = () => {
    isTracking.value = true
    document.addEventListener('copy', handleCopy)
    document.addEventListener('paste', handlePaste)
  }

  // Dừng theo dõi clipboard
  const stopTracking = () => {
    isTracking.value = false
    document.removeEventListener('copy', handleCopy)
    document.removeEventListener('paste', handlePaste)
  }

  // Xử lý khi copy
  const handleCopy = (event) => {
    if (!isTracking.value) return

    const selection = window.getSelection()
    const selectedText = selection.toString().trim()

    if (selectedText) {
      // Tìm nguồn gần nhất từ sidebar
      const source = findNearestSource(selectedText)
      if (source) {
        // Thêm thông tin nguồn vào clipboard
        const textWithCitation = `${selectedText}\n\nNguồn: ${source.title} - ${source.url}`

        // Cập nhật clipboard
        event.clipboardData.setData('text/plain', textWithCitation)
        event.preventDefault()

        // Thêm vào danh sách trích dẫn
        addCitation(source)
      }
    }
  }

  // Xử lý khi paste
  const handlePaste = (event) => {
    if (!isTracking.value) return

    const clipboardData = event.clipboardData || window.clipboardData
    const pastedText = clipboardData.getData('text')

    // Kiểm tra xem có thông tin nguồn không
    if (pastedText.includes('Nguồn:')) {
      // Tự động thêm vào danh sách trích dẫn
      const sourceInfo = extractSourceInfo(pastedText)
      if (sourceInfo) {
        addCitation(sourceInfo)
      }
    }
  }

  // Tìm nguồn gần nhất
  const findNearestSource = () => {
    // Logic để tìm nguồn phù hợp từ sidebar
    // Có thể dựa vào vị trí con trỏ, nội dung đã chọn, etc.
    return {
      title: 'Nguồn tìm kiếm',
      url: 'https://example.com',
      addedAt: new Date().toLocaleString('vi-VN')
    }
  }

  // Trích xuất thông tin nguồn từ text
  const extractSourceInfo = (text) => {
    const sourceMatch = text.match(/Nguồn:\s*(.+?)\s*-\s*(.+)/)
    if (sourceMatch) {
      return {
        title: sourceMatch[1],
        url: sourceMatch[2],
        addedAt: new Date().toLocaleString('vi-VN')
      }
    }
    return null
  }

  // Thêm trích dẫn
  const addCitation = (citation) => {
    citations.value.push(citation)
  }

  // Xóa trích dẫn
  const removeCitation = (index) => {
    citations.value.splice(index, 1)
  }

  // Lấy danh sách trích dẫn
  const getCitations = () => {
    return citations.value
  }

  // Xóa tất cả trích dẫn
  const clearCitations = () => {
    citations.value = []
  }

  // Tạo HTML với trích dẫn
  const generateCitationHTML = () => {
    if (citations.value.length === 0) return ''

    let html = '<div class="citations"><h4>Nguồn tham khảo:</h4><ol>'
    citations.value.forEach((citation) => {
      html += `<li><a href="${citation.url}" target="_blank">${citation.title}</a></li>`
    })
    html += '</ol></div>'

    return html
  }

  return {
    citations,
    isTracking,
    startTracking,
    stopTracking,
    addCitation,
    removeCitation,
    getCitations,
    clearCitations,
    generateCitationHTML
  }
}
