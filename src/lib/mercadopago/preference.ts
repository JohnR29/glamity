import { MercadoPagoConfig, Preference } from 'mercadopago'

export const client = new MercadoPagoConfig({
    accessToken: process.env.MP_ACCESS_TOKEN!,
    options: { timeout: 5000 }
})

export async function createPreference(id: string, title: string, amount: number) {
    const preference = new Preference(client)

    return preference.create({
        body: {
            items: [
                {
                    id,
                    title,
                    quantity: 1,
                    unit_price: amount,
                    currency_id: 'CLP'
                }
            ],
            back_urls: {
                success: `${process.env.NEXT_PUBLIC_APP_URL}/booking/success`,
                failure: `${process.env.NEXT_PUBLIC_APP_URL}/booking/failure`,
                pending: `${process.env.NEXT_PUBLIC_APP_URL}/booking/pending`
            },
            auto_return: 'approved',
            external_reference: id,
            notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`
        }
    })
}
