export interface MidtransTransactionParams {
  orderId: string
  grossAmount: number
  itemDetails: {
    id: string
    price: number
    quantity: number
    name: string
  }[]
  customerDetails: {
    firstName?: string
    lastName?: string
    email: string
    phone?: string
  }
}

export async function createSnapTransaction(
  params: MidtransTransactionParams
): Promise<{ token: string; redirect_url: string }> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY || ""
  const isMock =
    !serverKey ||
    serverKey.includes("placeholder") ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder")

  if (isMock) {
    console.log(`[MIDTRANS MOCK] Creating mock Snap token for amount: Rp ${params.grossAmount}`)
    // Return a mock token and redirect URL for testing
    return {
      token: `mock-snap-token-${Math.random().toString(36).substring(2, 9)}`,
      redirect_url: `https://app.sandbox.midtrans.com/snap/v2/vtweb/mock-payment-url`,
    }
  }

  // Base64 encode server key for Basic Auth (server_key:password, where password is empty)
  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`
  const endpoint = "https://app.sandbox.midtrans.com/snap/v1/transactions"

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: params.orderId,
          gross_amount: params.grossAmount,
        },
        item_details: params.itemDetails.map((item) => ({
          id: item.id,
          price: item.price,
          quantity: item.quantity,
          name: item.name,
        })),
        customer_details: {
          first_name: params.customerDetails.firstName || "Pelanggan",
          last_name: params.customerDetails.lastName || "Sigap.ai",
          email: params.customerDetails.email,
          phone: params.customerDetails.phone || "",
        },
      }),
    })

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      throw new Error(
        errBody?.error_messages?.join(", ") || `HTTP Error ${res.status}`
      )
    }

    return await res.json()
  } catch (err: any) {
    console.error("Midtrans API request failed:", err)
    throw new Error(`Midtrans transaction creation failed: ${err.message || err}`)
  }
}
