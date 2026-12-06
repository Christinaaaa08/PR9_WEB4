import { Injectable, PipeTransform } from "@nestjs/common"

// прибирає пробіли на початку і в кінці рядків
@Injectable()
export class TrimPipe implements PipeTransform {
    transform(value: any) {
        return this.trimValue(value)
    }

    trimValue(value: any): any {
        if (typeof value === "string") {
            return value.trim()
        }
        if (Array.isArray(value)) {
            return value.map(v => this.trimValue(v))
        }
        if (value !== null && typeof value === "object") {
            const result: any = {}
            for (const key of Object.keys(value)) {
                result[key] = this.trimValue(value[key])
            }
            return result
        }
        return value
    }
}
