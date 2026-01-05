
// =====================
// Action Types
// =====================
const SET_PAYMENT_METHOD = "checkout/SET_PAYMENT_METHOD";
const SET_SHIPPING_ADDRESS = "checkout/SET_SHIPPING_ADDRESS";
const SET_PROMO_CODE = "checkout/SET_PROMO_CODE";
const APPLY_GIFT_POINTS = "checkout/APPLY_GIFT_POINTS";
const RESET_CHECKOUT = "checkout/RESET_CHECKOUT";

// =====================
// Action Creators
// =====================

/**
 * paymentMethod example:
 * {
 *   type: "card" | "cash" | "paypal" | "applePay" | "googlePay",
 *   label: "Carte bancaire",
 *   last4: "4242" // optional
 * }
 */
export const setPaymentMethod = (paymentMethod) => ({
  type: SET_PAYMENT_METHOD,
  payload: paymentMethod,
});

/**
 * shippingAddress example:
 * {
 *   fullName: "Oumaima ...",
 *   phone: "+212...",
 *   city: "Casablanca",
 *   addressLine1: "...",
 *   addressLine2: "...", // optional
 *   zip: "...." // optional
 * }
 */
export const setShippingAddress = (shippingAddress) => ({
  type: SET_SHIPPING_ADDRESS,
  payload: shippingAddress,
});

/**
 * promo example:
 * { code: "WELCOME10", discountType: "percent", value: 10 }
 * or { code: "SHIPFREE", discountType: "shipping", value: 40 }
 * Keep it simple: you can store only { code } if you want.
 */
export const setPromoCode = (promo) => ({
  type: SET_PROMO_CODE,
  payload: promo,
});

/**
 * gift/points example:
 * { enabled: true, amount: 20 } // amount in currency
 */
export const applyGiftPoints = (gift) => ({
  type: APPLY_GIFT_POINTS,
  payload: gift,
});

export const resetCheckout = () => ({
  type: RESET_CHECKOUT,
});

// =====================
// Initial State
// =====================
const initialState = {
  paymentMethod: null,
  shippingAddress: null,

  promo: null, // you can store { code } or detailed discount object
  gift: {
    enabled: false,
    amount: 0,
  },
};

// =====================
// Reducer
// =====================
export default function checkoutReducer(state = initialState, action) {
  switch (action.type) {
    case SET_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethod: action.payload,
      };

    case SET_SHIPPING_ADDRESS:
      return {
        ...state,
        shippingAddress: action.payload,
      };

    case SET_PROMO_CODE:
      return {
        ...state,
        promo: action.payload,
      };

    case APPLY_GIFT_POINTS: {
      const enabled = Boolean(action.payload?.enabled);
      const amount = Number(action.payload?.amount || 0);

      return {
        ...state,
        gift: {
          enabled,
          amount: enabled ? Math.max(0, amount) : 0,
        },
      };
    }

    case RESET_CHECKOUT:
      return initialState;

    default:
      return state;
  }
}

// =====================
// Optional Selectors (pratique)
// =====================

export const selectPaymentMethod = (state) => state.checkout.paymentMethod;
export const selectShippingAddress = (state) => state.checkout.shippingAddress;
export const selectPromo = (state) => state.checkout.promo;
export const selectGift = (state) => state.checkout.gift;
