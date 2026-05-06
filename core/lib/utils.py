def only_digits(data: str) -> str:
    return ''.join([x for x in data if str(x).isdigit()])


def format_cnpj(o: str) -> str:
    d = only_digits(o)
    if len(d) != 14:
        raise RuntimeError(f'cannot format cnpj {o}')
    return f'{d[0:2]}.{d[2:5]}.{d[5:8]}/{d[8:12]}-{d[12:]}'


def format_cpf(o: str) -> str:
    d = only_digits(o)
    if len(d) != 11:
        raise RuntimeError(f'cannot format cpf {o}')
    return f'{d[0:3]}.{d[3:6]}.{d[6:9]}-{d[9:12]}'


def format_currency_cents(val_cents: int):
    return f"{val_cents / 100:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def format_height(val: int):
    as_str = str(val)
    assert len(as_str) == 3
    return as_str[0] + ',' + as_str[1:]


def format_postal_code(postal_code: str):
    assert len(postal_code) == 8
    return postal_code[0:2] + '.' + postal_code[2:5] + '-' + postal_code[5:]


def format_phone_number(phone_number: str):
    return phone_number[:len(phone_number) - 4] + '-' + phone_number[len(phone_number) - 4:]
