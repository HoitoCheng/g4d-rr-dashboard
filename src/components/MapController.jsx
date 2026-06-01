import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

export default function MapController({ flyTo }) {
  const map = useMap()
  useEffect(() => {
    if (flyTo) {
      map.flyTo([flyTo.lat, flyTo.lng], 7, { duration: 1.2, easeLinearity: 0.25 })
    }
  }, [flyTo, map])
  return null
}