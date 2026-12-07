const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export interface ErroResponse {
    timestamp: string;
    status: number;
    mensagem: string;
    detalhes: string[];
}

export class ErroApi extends Error {
    status: number;
    detalhes: string[];
    constructor(status: number, mensagem: string, detalhes: string[] = []) {
        super(mensagem);
        this.status = status;
        this.detalhes = detalhes;
    }   
}

type Params = Record<string, string | number | boolean | undefined | null>;

function montarUrl(caminho: string, params?: Params) {
    const url = new URL(BASE_URL + caminho, window.location.origin);
    Object.entries(params ?? {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    });
    return url.toString();
}

async function requisicao<T>(metodo: string, caminho: string, corpo?: unknown, params?: Params): Promise<T> {
    let resposta: Response;
    try {
        resposta = await fetch(montarUrl(caminho, params), {
            method: metodo,
            headers: corpo !== undefined ? { "Content-Type": "application/json" } : undefined,
            body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
        });
    } catch {
        throw new ErroApi(0, "Não foi possível conectar ao servidor. O backend está rodando?");
    }

    if (resposta.status === 204) return undefined as T; const texto = await resposta.text();
    const json = texto ? JSON.parse(texto) : undefined;
    if (!resposta.ok) {
        const erro = json as Partial<ErroResponse> | undefined;
        throw new ErroApi(resposta.status,
        erro?.mensagem ?? `Erro ${resposta.status}`,
        erro?.detalhes ?? []);
    }
    return json as T;
}
    
export const api = {
    get: <T>(c: string, params?: Params) => requisicao<T>("GET", c, undefined, params),
    post: <T>(c: string, corpo?: unknown) => requisicao<T>("POST", c, corpo),
    put: <T>(c: string, corpo: unknown) => requisicao<T>("PUT", c, corpo),
    patch: <T>(c: string, corpo?: unknown) => requisicao<T>("PATCH", c, corpo),
    delete: (c: string) => requisicao<void>("DELETE", c),
};