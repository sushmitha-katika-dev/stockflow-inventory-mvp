package com.stockflow.dto;

public record LoginResponse(
        String accessToken,
        String tokenType) {

}
