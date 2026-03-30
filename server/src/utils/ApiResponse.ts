class ApiResponse {
  static success(res: any, data: any = null, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static created(res: any, data: any = null, message = 'Created successfully') {
    return this.success(res, data, message, 201);
  }
}

export default ApiResponse;
