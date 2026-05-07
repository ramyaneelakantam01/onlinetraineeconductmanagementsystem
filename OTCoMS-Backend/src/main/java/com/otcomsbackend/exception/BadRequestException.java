package com.otcomsbackend.exception;

public class BadRequestException extends RuntimeException {
    public BadRequestException() {
        super("You are already logged in from another session.");
    }

    public BadRequestException(String msg) {
        super(msg);
    }
}