import { DashboardModel } from '../models/dashboard.model'

export const DashboardController = {
  async getSummary() {
    return await DashboardModel.getSummary()
  }
}
