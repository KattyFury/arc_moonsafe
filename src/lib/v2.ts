// The V2 build (scripts/deploy-v2.mjs sets VITE_V2=1). The live V1 app never sees what is behind it.
export const V2 = import.meta.env.VITE_V2 === '1'
