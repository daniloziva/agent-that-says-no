const rsd = new Intl.NumberFormat('sr-Latn-RS', { maximumFractionDigits: 0 })

export const iznos = (n: number) => `${rsd.format(n)} RSD`

export const STATUS: Record<string, string> = {
  nova: 'Nova',
  isporucena: 'Isporučena',
  fakturisana: 'Fakturisana',
}
