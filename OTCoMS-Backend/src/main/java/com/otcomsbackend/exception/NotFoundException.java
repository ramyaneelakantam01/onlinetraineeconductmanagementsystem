package com.otcomsbackend.exception;

public class NotFoundException extends RuntimeException {
    public NotFoundException() {
        super("User Not Found");
    }

    public NotFoundException(String msg) {
        super(msg);
    }
}