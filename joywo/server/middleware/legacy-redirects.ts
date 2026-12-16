// The old WordPress site used addresses like joywo.org/?p=1200. Google still lists some.
// Send them permanently to the matching new page so links and search ranking carry over.
const OLD_POSTS: Record<string, string> = {
  '154': '/about', // Who we are
  '634': '/about', // Promoting Women Economic Empowerment in Kenya and beyond
  '1200': '/how-to-join', // Table banking forms and calculations
}

export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  const p = url.searchParams.get('p') || url.searchParams.get('page_id')
  if (url.pathname === '/' && p) return sendRedirect(event, OLD_POSTS[p] || '/', 301)
})
