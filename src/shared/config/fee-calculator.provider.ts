import { STORE_CONFIG, StoreConfig } from "./app-config.provider.js"

export const FEE_CALCULATOR = "FEE_CALCULATOR"

export interface FeeCalculator {
    calculateTax(amount: number): number
}

export const FeeCalculatorProvider = {
    provide: FEE_CALCULATOR,
    useFactory: (config: StoreConfig): FeeCalculator => {
        return {
            calculateTax(amount: number) {
                return Math.round(amount * config.taxPercent) / 100
            }
        }
    },
    inject: [STORE_CONFIG]
}
