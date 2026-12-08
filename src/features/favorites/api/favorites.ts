import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import philae from '../assets/philae.jpg'
import type { FavoritePlace } from '../types'

// Sample images are links from the Stitch export and may expire; real images come from the API
let sample: FavoritePlace[] = [
  { id: 'karnak', name: 'Karnak Temple Complex', location: 'Luxor · Ancient Temple', rating: 4.9, priceFrom: 450, isOpen: true, imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrA2McmJ7J3KfUxqgyD6mq3sE9Od1sJ6lzPpkA4whwBYRL7lizR8LPSXVC_YcC_NrsiMxgn7upofZFfkQmlGlkmFFkZsCmZp0aAVPl3U2nLE0CXG5aquFRrZGck4YRf5zkNSvraDpJSlS1NV_6nMZwjCcwK6HOTyDq6a6riAwKIYqrpokYZz8cdxhRCtJW60mRqX-tWdYfDFo3_xfcS2KHF-tcQkfwZjdfxDAHgM7fCN_kJR7Dc' },
  { id: 'valley-of-the-kings', name: 'Valley of the Kings', location: 'Luxor · Royal Tombs', rating: 4.8, priceFrom: 600, isOpen: true, imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrDN9ZBT2jn5mcbOIZRiTcwp3wnNeU7dbENcTditvpZ5GhwgHh0wsdd4AqEDIkvcQ-01MUgi_IwnWNoTdlNnt2CfUZaZnflT8HaqbP3asVPmMIBTblwWue24UX6X3gB-zwX2CWRSz5zsDn8pEXMOHBZocNMEuXRf9u6rno54p8Vi7A4zwdmg6cD4TbU2dkhujSlOsjEcQH46PTjBnw3JkmBrJAJgh0vjTNlB8VqRUyK3yXRArtU' },
  { id: 'philae', name: 'Philae Island Temple', location: 'Aswan · Island Sanctuary', rating: 4.9, priceFrom: 450, isOpen: true, imageUrl: philae },
  { id: 'egyptian-museum', name: 'Egyptian Museum Cairo', location: 'Cairo · Museum', rating: 4.7, priceFrom: 350, isOpen: true, imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrAOJeBUW2pnaDmrY5MtBFK-2LDAIb-uuRvXlUajwRUhh_cDnmBQGs9RbwyqKiiiDlphn0-ydD7xAcnyPPMwwqUdEd3kQ-bJTURHSenIGdq8DSuTGN73PB3aT5bEr7mmzBJiLMDoBV17jpRk2YUxmABPPcPShilnRpwiBSP90zQFkUl0E0PyV1RV8Kdpilj0U76znMkftNJ6pQ6D8qRiFg9uCq32gX05PIshjdMsszFyiVj0yVg' },
]

export async function getFavorites(): Promise<FavoritePlace[]> {
  if (USE_MOCKS) return mockResponse(sample)
  return (await api.get<FavoritePlace[]>('/favorites')).data
}

export async function removeFavorite(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.filter((place) => place.id !== id)
    return mockResponse(undefined, 200)
  }
  await api.delete(`/favorites/${id}`)
}
