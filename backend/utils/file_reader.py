def read_uploaded_file(file_content: bytes, filename: str) -> str:
    """
    Read and decode uploaded file content
    """
    try:
        # Try UTF-8 first
        return file_content.decode('utf-8')
    except UnicodeDecodeError:
        # Fallback to latin-1
        try:
            return file_content.decode('latin-1')
        except Exception as e:
            raise ValueError(f"Unable to decode file {filename}: {str(e)}")


def validate_file_extension(filename: str, allowed_extensions: list) -> bool:
    """
    Validate file extension
    """
    return any(filename.lower().endswith(ext) for ext in allowed_extensions)
