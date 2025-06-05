export interface IStationStatus {
    platformScreenDoorStatus: string
    physicalPlatform: string
    onDutyStaffNumbers: string
    earlywarn: string[]
    platform: string
    stationPassengerFlow: string
    [key: string]: any
}

export const enum ProjectModeEnum {
   'COLLABORATIVECENTER' = 'COLLABORATIVE_CENTER',
   'SMARTCREWSERVICE' = 'SMARTCREW_SERVICE'
}

export interface IGetStore {
    (): {
        appStore?: any
        settingStore?: any
        lineStore?: any
    }
}