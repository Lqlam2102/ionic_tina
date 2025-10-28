export const TokenKeyAuth = JSON.parse(localStorage.getItem("auth"));

export const getAccessToken = () => {
    const TokenKeyAuth_curent = JSON.parse(localStorage.getItem("auth"));
    return `Bearer ${TokenKeyAuth_curent}`
}