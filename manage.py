import argparse
from getpass import getpass

from app import auth

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="创建本机维护账号或重置密码")
    parser.add_argument("username")
    args = parser.parse_args()
    password = getpass("管理员密码（至少 12 字符）：")
    if password != getpass("再次输入密码："):
        raise SystemExit("两次密码不同")
    auth.set_admin(args.username, password)
    print("管理员账号已保存，旧会话已撤销。")
