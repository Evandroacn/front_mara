import { cn } from '@/lib/cn'

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`

/** Camada posicionada por `inset` com a imagem preenchendo a área (igual ao Figma). */
function Layer({ src, className }: { src: string; className: string }) {
  return (
    <div className={cn('absolute', className)}>
      <img src={asset(src)} alt="" className="absolute inset-0 block size-full max-w-none" />
    </div>
  )
}

/** Ilustração "menino lendo" (Learning-cuate) sobre blob lilás — composição do Figma. */
export function BoyIllustration({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative aspect-[401.132/330]', className)}>
      <Layer src="74e87.svg" className="top-[3.64%] left-[3.14%] h-[96.36%] w-[96.86%]" />
      <div className="absolute top-0 left-0 h-[94.97%] w-[78.13%] overflow-hidden">
        <Layer src="2301e.svg" className="inset-[83.94%_8.26%_15.87%_8.26%]" />
        <Layer src="9c936.svg" className="inset-[0_6.95%_30.13%_0]" />
        <Layer src="0dec5.svg" className="inset-[32.96%_17.35%_14.72%_24.26%]" />
        <Layer src="d37f9.svg" className="inset-[69.86%_6.81%_14.17%_54.48%]" />
        <Layer src="aa5b7.svg" className="inset-[70.48%_68.12%_14.35%_9.05%]" />
      </div>
    </div>
  )
}

/** Ilustração "menina estudando" (Learning-pana, espelhada) sobre blob lilás — composição do Figma. */
export function GirlIllustration({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative aspect-[393.448/349]', className)}>
      <Layer src="9fc7c.svg" className="top-[7.49%] left-0 h-[92.35%] w-full" />
      <div className="absolute top-0 left-0 h-full w-[88.7%] -scale-x-100 overflow-hidden">
        <Layer src="fe8ab.svg" className="inset-[14.53%_15%_33.57%_11.92%]" />
        <Layer src="3be70.svg" className="inset-[29.51%_13.3%_8.7%_24.5%]" />
        <Layer src="307ca.svg" className="inset-[128.58%_5.62%_-70.47%_14.1%]" />
      </div>
    </div>
  )
}

/** Formas decorativas mostarda fixas nas laterais da tela durante o scroll (ocultas no mobile). */
export function HeroShapes() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden opacity-45 transition-opacity duration-300 md:block xl:opacity-100"
    >
      {/* Estrela superior direita */}
      <div className="absolute top-[14vh] right-0 aspect-[223/222.146] w-[165px] translate-x-[45%] lg:w-[225px]">
        <img src={asset('63d0b.svg')} alt="" className="absolute inset-0 block size-full max-w-none" />
      </div>

      {/* Estrela inferior direita */}
      <div className="absolute right-0 bottom-[10vh] aspect-square w-[160px] translate-x-[46%] lg:w-[215px]">
        <img src={asset('582cc.svg')} alt="" className="absolute inset-0 block size-full max-w-none -rotate-90" />
      </div>

      {/* Forma ondulada esquerda */}
      <div className="absolute top-[34vh] left-0 flex h-[230px] w-[132px] -translate-x-[48%] items-center justify-center lg:h-[270px] lg:w-[154px]">
        <div className="relative h-[132px] w-[230px] shrink-0 -rotate-90 lg:h-[154px] lg:w-[270px]">
          <img src={asset('235a7.svg')} alt="" className="absolute inset-0 block size-full max-w-none" />
        </div>
      </div>
    </div>
  )
}
