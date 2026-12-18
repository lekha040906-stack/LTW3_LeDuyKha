package com.example.customerservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
    @NotBlank(message = "Tên khách hàng không được để trống")
    @Size(max = 120, message = "Tên khách hàng tối đa 120 ký tự")
    String name,

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^(0|\\+84)[3|5|7|8|9][0-9]{8}$", message = "Số điện thoại không đúng định dạng Việt Nam (10 số)")
    String phone,

    @Email(message = "Email không đúng định dạng")
    String email
) {}
