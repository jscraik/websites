import { useEffect, useState } from "react"
import { HeartIcon, LayersIcon } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, type CarouselApi } from "@brainwav/brand-kit/ui/carousel"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import { Button } from "@brainwav/brand-kit/ui/button"
import box from "@brainwav/brand-kit/assets/opening-positioning.webp"
import cube from "@brainwav/brand-kit/assets/opening-voice.webp"
import cards from "@brainwav/brand-kit/assets/opening-print.webp"
import { flip } from "./model"

const pictures = [
  { image: box, name: "The parcel", alt: "A black Skills SDK box sealed with orange tape" },
  { image: cards, name: "The cards", alt: "Printed brAInwav cards on Ink, Paper and Orange" },
  { image: cube, name: "The cube", alt: "Jamie's blue portrait split across a puzzle cube" },
]
const opts = { loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }

function Picture({ index }: { index: number }) {
  const { image, alt } = pictures[index]
  return <img src={image.src} width={image.width} height={image.height} alt={alt} loading="lazy" draggable={false} />
}

function usePhoto() {
  const [api, setApi] = useState<CarouselApi>()
  const [index, show] = useState(0)
  useEffect(() => {
    if (!api) return
    const update = () => show(api.selectedScrollSnap())
    update()
    api.on("select", update)
    return () => { api.off("select", update) }
  }, [api])
  return { index, setApi }
}

export function CarouselStudy() {
  const { index, setApi } = usePhoto()
  return <Carousel aria-label="Studio covers" opts={opts} setApi={setApi}>
    <CarouselContent>
      {pictures.map(({ name }, i) => <CarouselItem key={name}>
        <div className="demo-picture"><Picture index={i} /></div>
      </CarouselItem>)}
    </CarouselContent>
    <div className="demo-line spread">
      <CarouselPrevious className="static translate-y-0" />
      <span role="status">{pictures[index].name} · {index + 1} / {pictures.length}</span>
      <CarouselNext className="static translate-y-0" />
    </div>
  </Carousel>
}

export function Stack() {
  const [index, pick] = useState(2)
  const [liked, set] = useState<number[]>([])
  return <div className="demo-stack">
    <div className="demo-photos">{pictures.map(({ name }, i) =>
      <div key={name} data-depth={(pictures.length + i - index) % pictures.length} aria-hidden={i !== index}><Picture index={i} /></div>)}</div>
    <div className="demo-line spread">
      <Button variant="outline" onClick={() => pick((index + 1) % pictures.length)}><LayersIcon />Next photo</Button>
      <Toggle variant="filled" aria-label={"Like " + pictures[index].name} pressed={liked.includes(index)} onPressedChange={() => set(flip(liked, index))}>
        <HeartIcon fill={liked.includes(index) ? "currentColor" : "none"} />{liked.includes(index) ? "Liked" : "Like"}
      </Toggle>
    </div>
    <span role="status">{pictures[index].name} · {liked.length} liked</span>
  </div>
}
