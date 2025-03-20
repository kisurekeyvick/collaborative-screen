export interface IDrableEcho {
    action: 'isMoving' | 'movingStop'
    payload?: any
    [key: string]: any
}