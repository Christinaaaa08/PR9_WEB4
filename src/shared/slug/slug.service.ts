import { Injectable } from "@nestjs/common"

// таблиця для транслітерації українських букв
const letters: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "h",
    ґ: "g",
    д: "d",
    е: "e",
    є: "ye",
    ж: "zh",
    з: "z",
    и: "y",
    і: "i",
    ї: "yi",
    й: "i",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "kh",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "shch",
    ь: "",
    ю: "yu",
    я: "ya",
    "'": "",
    "’": "",
    ʼ: "",
    "`": ""
}

@Injectable()
export class SlugService {
    generateSlug(title: string): string {
        if (!title || title.trim() === "") {
            return ""
        }

        let result = ""
        for (const char of title.toLowerCase().trim()) {
            if (letters[char] !== undefined) {
                result += letters[char]
            } else {
                result += char
            }
        }

        // все що не букви і не цифри міняємо на дефіс
        result = result.replace(/[^a-z0-9]+/g, "-")
        // прибираємо дефіси на початку і в кінці
        result = result.replace(/^-+|-+$/g, "")
        return result
    }
}
