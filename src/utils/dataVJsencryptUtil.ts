import JSEncrypt from 'jsencrypt';

/**
 * @desc http://tools.jb51.net/password/rsa_encode
 * 用于生成私钥、公钥
 */
/** 私钥 */
export const privateKey = `-----BEGIN RSA PRIVATE KEY-----
MIIBOgIBAAJAY8oGp7ryFatzs8sOKOBw3Ot2UHb3BC5nSzQIZB6XsaLUwuqkx408
AlPtvUr6u4sBgS+jtOiksVhkwxz/wghPyQIDAQABAkAr6t7w9OLUTKfYShaKQPUL
FYn1sdXW/kExpM3ImnoykCJfnGzqj4ZgFpMUbLAk0Xg1WXz4WKN3UR+OI8SDKttd
AiEAxev5rl6kmxE/oSKHslNR0X8l5Aolq46r7pKeOotL5QcCIQCBEkJJCsdWNBKz
O8lkotLi/uPR/OHqUojl7CinNLNArwIhAJQS2qbo6c+V1PvxwIHasiDBNpDoQoya
XelMShLUukArAiBfWTu6dcn4NpOx8HLAc0BTDHUERUonLj2PjLwjeV0KZQIhAIul
3IST8iRWdrJ33g/VCQI44KF1iPOdBePkoZtPn3ci
-----END RSA PRIVATE KEY-----`;

/** 公钥 */
export const publicKey = `-----BEGIN PUBLIC KEY-----
MFswDQYJKoZIhvcNAQEBBQADSgAwRwJAY8oGp7ryFatzs8sOKOBw3Ot2UHb3BC5n
SzQIZB6XsaLUwuqkx408AlPtvUr6u4sBgS+jtOiksVhkwxz/wghPyQIDAQAB
-----END PUBLIC KEY-----`;

/**
 * 最长加密长度
 */
const MAX_ENCRYPT_BLOCK = 117;
/**
 * 最长解码长度
 */
const MAX_DECRYPT_BLOCK = 128;

/**
 * @function
 * @desc RSA解密
 * @param str 
 */
export const decryptRSA = (str: string) => {
    const decrypt = new JSEncrypt()
    decrypt.setPrivateKey(privateKey)
    const decryptMsg = decrypt.decrypt(str)

    return decryptMsg
}

/**
 * @function
 * @desc RSA加密
 * @param str 
 */
export const encryptRSA = (str: string) => {
    const jsencrypt = new JSEncrypt()
    jsencrypt.setPublicKey(publicKey)
    const chunkSize = MAX_ENCRYPT_BLOCK;
    const textLen = str.length;

    let offset = 0; // 分段偏移量
    let encrypted = ''; // 加密结果
    // 分段加密
    while (offset < textLen) {
        let chunk = str.substr(offset, chunkSize); // 提取分段数据
        let enc = jsencrypt.encrypt(chunk); // 加密分段数据
        encrypted += enc; // 连接加密结果
        offset += chunkSize; // 更新偏移量
    }

    return encrypted
}
