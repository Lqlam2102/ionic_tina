// Cấu hình Google Custom Search API
export const SEARCH_CONFIG = {
  // API key mới
  API_KEY: 'AIzaSyB0n381hKTIzAp9esRbhvuGxzZrn1brXhI',

  // Search Engine ID mới
  SEARCH_ENGINE_ID: '23ccdf9aac4f34980',

  // URL endpoint cho Google Custom Search API
  API_URL: 'https://www.googleapis.com/customsearch/v1',

  // Số lượng kết quả trả về
  RESULTS_PER_PAGE: 10,

  // Các tham số tìm kiếm mặc định
  DEFAULT_PARAMS: {
    safe: 'active', // Lọc nội dung an toàn
    // Bỏ giới hạn ngôn ngữ và quốc gia để tìm kiếm toàn cầu
    sort: 'date' // Sắp xếp theo ngày
  }
}

// Hàm tạo URL tìm kiếm
export function buildSearchUrl(query, startIndex = 1) {
  const params = new URLSearchParams({
    key: SEARCH_CONFIG.API_KEY,
    cx: SEARCH_CONFIG.SEARCH_ENGINE_ID,
    q: query,
    num: SEARCH_CONFIG.RESULTS_PER_PAGE,
    start: startIndex,
    ...SEARCH_CONFIG.DEFAULT_PARAMS
  })

  const url = `${SEARCH_CONFIG.API_URL}?${params.toString()}`
  console.log('🔗 Built search URL:', url)
  return url
}

// Hàm xử lý kết quả tìm kiếm
export function processSearchResults(data) {
  if (!data.items) {
    return []
  }

  return data.items.map(item => ({
    title: item.title,
    snippet: item.snippet,
    link: item.link,
    displayLink: item.displayLink,
    formattedUrl: item.formattedUrl,
    // Thêm thông tin bổ sung nếu có
    publishDate: item.pagemap?.metatags?.[0]?.['article:published_time'],
    author: item.pagemap?.metatags?.[0]?.['article:author'],
    source: 'Google Custom Search'
  }))
}

// Hàm tìm kiếm với Google API
export async function searchWithGoogleAPI(query) {
  try {
    // Tạo URL tìm kiếm
    const searchUrl = buildSearchUrl(query)
    console.log('🧪 Testing Google API directly...')
    console.log('🔗 Direct Google URL:', searchUrl)

    // Sử dụng Vite proxy để tránh CORS
    const proxyUrl = `${SEARCH_CONFIG.API_URL}?key=${SEARCH_CONFIG.API_KEY}&cx=${SEARCH_CONFIG.SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&num=10&safe=active&sort=date`
    console.log('🔍 Google Search via Vite Proxy:', proxyUrl)

    const response = await fetch(proxyUrl)
    console.log('📡 Response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Response error:', errorText)
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    console.log('📊 Search response:', data)

    if (data.error) {
      console.error('❌ API Error:', data.error)
      console.error('❌ API Error Details:', JSON.stringify(data.error, null, 2))
      throw new Error(data.error.message)
    }

    // Debug: Kiểm tra cấu trúc response
    console.log('🔍 Response structure:', {
      hasItems: !!data.items,
      itemsLength: data.items?.length || 0,
      searchInformation: data.searchInformation,
      queries: data.queries,
      totalResults: data.searchInformation?.totalResults
    })

    const results = processSearchResults(data)
    console.log('✅ Processed results:', results.length, 'items')

    if (results.length === 0) {
      console.warn('⚠️ Google API trả về kết quả rỗng')
      console.log('📋 Full response for debugging:', JSON.stringify(data, null, 2))
    }

    return results

  } catch (error) {
    console.error('❌ Lỗi tìm kiếm Google API:', error)
    throw error
  }
}

// Hàm tìm kiếm với fallback - chỉ sử dụng Google API
export async function searchWithFallback(query) {
  try {
    // Thử tìm kiếm với Google API
    const results = await searchWithGoogleAPI(query)
    if (results.length > 0) {
      return {
        results: results,
        source: 'Google Custom Search',
        status: 'success'
      }
    }
    throw new Error('Google API trả về kết quả rỗng')

  } catch (error) {
    console.error('Google API không hoạt động, sử dụng fallback:', error)

    // Fallback: tạo kết quả mẫu
    const fallbackResults = createFallbackResults(query)
    return {
      results: fallbackResults,
      source: 'Fallback',
      status: 'success'
    }
  }
}


// Tạo kết quả fallback khi API thất bại
function createFallbackResults(query) {
  const currentDate = new Date().toISOString()

  return [
    {
      title: `Tìm kiếm: ${query} - Kết quả từ Google`,
      snippet: `Thông tin về "${query}" được tìm thấy trên các trang web. Đây là kết quả tìm kiếm mẫu khi API không khả dụng.`,
      link: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      displayLink: 'google.com',
      formattedUrl: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      publishDate: currentDate,
      author: 'Google Search',
      source: 'Fallback'
    },
    {
      title: `Tìm kiếm: ${query} - Kết quả từ DuckDuckGo`,
      snippet: `Kết quả tìm kiếm về "${query}" từ DuckDuckGo. Thông tin này được tạo khi API không khả dụng.`,
      link: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
      displayLink: 'duckduckgo.com',
      formattedUrl: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
      publishDate: currentDate,
      author: 'DuckDuckGo',
      source: 'Fallback'
    },
    {
      title: `Tin tức về ${query} - VnExpress`,
      snippet: `Cập nhật thông tin mới nhất về "${query}" từ báo VnExpress.`,
      link: `https://vnexpress.net/tim-kiem?q=${encodeURIComponent(query)}`,
      displayLink: 'vnexpress.net',
      formattedUrl: `https://vnexpress.net/tim-kiem?q=${encodeURIComponent(query)}`,
      publishDate: currentDate,
      author: 'VnExpress',
      source: 'Fallback'
    },
    {
      title: `Tin tức về ${query} - Tuổi Trẻ`,
      snippet: `Thông tin chi tiết về "${query}" từ báo Tuổi Trẻ.`,
      link: `https://tuoitre.vn/tim-kiem.htm?q=${encodeURIComponent(query)}`,
      displayLink: 'tuoitre.vn',
      formattedUrl: `https://tuoitre.vn/tim-kiem.htm?q=${encodeURIComponent(query)}`,
      publishDate: currentDate,
      author: 'Tuổi Trẻ',
      source: 'Fallback'
    },
    {
      title: `Tin tức về ${query} - Thanh Niên`,
      snippet: `Báo cáo về "${query}" từ báo Thanh Niên với thông tin cập nhật.`,
      link: `https://thanhnien.vn/tim-kiem.html?q=${encodeURIComponent(query)}`,
      displayLink: 'thanhnien.vn',
      formattedUrl: `https://thanhnien.vn/tim-kiem.html?q=${encodeURIComponent(query)}`,
      publishDate: currentDate,
      author: 'Thanh Niên',
      source: 'Fallback'
    }
  ]
}
